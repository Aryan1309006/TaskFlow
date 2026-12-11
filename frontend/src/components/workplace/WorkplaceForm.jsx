import { useEffect, useState } from "react";
import {
  Briefcase,
  Building2,
  Check,
  Code2,
  Eye,
  Globe2,
  LockKeyhole,
  Palette,
  Plus,
  Rocket,
  Send,
  Sparkles,
  UsersRound,
  X,
} from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import workplaceIllustration from "../../assets/workplace/workspace form.png";
import { apiRequest, readApiResponse } from "../../services/api";

const iconOptions = [
  { value: "briefcase", label: "Briefcase", Icon: Briefcase },
  { value: "users", label: "Team", Icon: UsersRound },
  { value: "rocket", label: "Rocket", Icon: Rocket },
  { value: "code", label: "Code", Icon: Code2 },
  { value: "palette", label: "Design", Icon: Palette },
  { value: "building", label: "Building", Icon: Building2 },
];

const colorOptions = [
  { value: "#6D4AFF", label: "Violet" },
  { value: "#3B82F6", label: "Blue" },
  { value: "#22C55E", label: "Green" },
  { value: "#F97316", label: "Orange" },
];

const isValidEmail = (email) =>
  email.length <= 50 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

const WorkplaceForm = () => {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    name: "",
    description: "",
    icon: "briefcase",
    color: "#6D4AFF",
    visibility: "private",
    status: "active",
  });
  const [emailInput, setEmailInput] = useState("");
  const [inviteEmails, setInviteEmails] = useState([]);
  const [pendingInvites, setPendingInvites] = useState([]);
  const [createdWorkspace, setCreatedWorkspace] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [notice, setNotice] = useState(null);

  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleEscape = (event) => {
      if (event.key === "Escape" && !isSubmitting) {
        navigate("/workspace/overview");
      }
    };

    window.addEventListener("keydown", handleEscape);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleEscape);
    };
  }, [isSubmitting, navigate]);

  const selectedIcon =
    iconOptions.find((option) => option.value === form.icon) || iconOptions[0];
  const Icon = selectedIcon.Icon;

  const updateForm = (event) => {
    const { name, value } = event.target;
    setForm((currentForm) => ({ ...currentForm, [name]: value }));
  };

  const addInvite = () => {
    const email = emailInput.trim().toLowerCase();
    if (!isValidEmail(email)) {
      setNotice({
        type: "error",
        message: "Enter a valid email address (50 characters or fewer).",
      });
      return;
    }
    if (inviteEmails.includes(email)) {
      setNotice({ type: "error", message: "That email has already been added." });
      return;
    }

    setInviteEmails((emails) => [...emails, email]);
    setEmailInput("");
    setNotice(null);
  };

  const sendInvitations = async (workspace, emails) => {
    const results = await Promise.allSettled(
      emails.map(async (email) => {
        const response = await apiRequest(
          `/workspaces/${workspace._id}/invitations`,
          {
            method: "POST",
            body: JSON.stringify({ email, role: "member" }),
          },
        );
        await readApiResponse(response);
        return email;
      }),
    );
    const failedEmails = results.flatMap((result, index) =>
      result.status === "rejected" ? [emails[index]] : [],
    );
    setPendingInvites(failedEmails);
    return {
      sentCount: emails.length - failedEmails.length,
      failedEmails,
    };
  };

  const submitForm = async (event) => {
    event.preventDefault();
    setIsSubmitting(true);
    setNotice(null);

    try {
      const response = await apiRequest("/workspaces", {
        method: "POST",
        body: JSON.stringify(form),
      });
      const payload = await readApiResponse(response);
      const workspace = payload.data;
      if (!workspace?._id) {
        throw new Error("Workspace was created, but its ID was not returned.");
      }

      setCreatedWorkspace(workspace);
      if (inviteEmails.length === 0) {
        setNotice({
          type: "success",
          message: "Workspace created successfully.",
        });
        return;
      }

      const { sentCount, failedEmails } = await sendInvitations(
        workspace,
        inviteEmails,
      );
      if (failedEmails.length > 0) {
        setNotice({
          type: "warning",
          message: `Workspace created. ${sentCount} invitation(s) sent; failed for: ${failedEmails.join(", ")}.`,
        });
      } else {
        setNotice({
          type: "success",
          message: `Workspace created and ${sentCount} invitation(s) sent.`,
        });
      }
    } catch (error) {
      setNotice({
        type: "error",
        message:
          error.status === 401
            ? "Sign in before creating a workspace or sending invitations."
            : error.message,
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const retryInvitations = async () => {
    if (!createdWorkspace || pendingInvites.length === 0) {
      return;
    }

    setIsSubmitting(true);
    setNotice(null);
    try {
      const { sentCount, failedEmails } = await sendInvitations(
        createdWorkspace,
        pendingInvites,
      );
      setNotice(
        failedEmails.length > 0
          ? {
              type: "warning",
              message: `Sent ${sentCount} invitation(s). Still unable to send to: ${failedEmails.join(", ")}.`,
            }
          : {
              type: "success",
              message: "All pending invitations were sent.",
            },
      );
    } catch (error) {
      setNotice({ type: "error", message: error.message });
    } finally {
      setIsSubmitting(false);
    }
  };

  const noticeStyle = {
    error: "border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-900 dark:bg-rose-950/50 dark:text-rose-300",
    warning:
      "border-amber-200 bg-amber-50 text-amber-800 dark:border-amber-900 dark:bg-amber-950/50 dark:text-amber-300",
    success:
      "border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-900 dark:bg-emerald-950/50 dark:text-emerald-300",
  };

  return (
    <div
      className="fixed inset-0 z-50 grid place-items-center bg-slate-950/55 p-3 backdrop-blur-sm sm:p-6"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !isSubmitting) {
          navigate("/workspace/overview");
        }
      }}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="create-workspace-title"
        className="relative mx-auto grid max-h-[calc(100vh-1.5rem)] w-full max-w-6xl overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-2xl shadow-slate-950/20 dark:border-slate-800 dark:bg-slate-900 sm:max-h-[calc(100vh-3rem)] lg:grid-cols-[1.15fr_0.85fr]"
      >
        <button
          type="button"
          aria-label="Close workspace form"
          onClick={() => navigate("/workspace/overview")}
          disabled={isSubmitting}
          className="absolute right-4 top-4 z-10 grid size-9 place-items-center rounded-full border border-slate-200 bg-white/90 text-slate-500 shadow-sm transition hover:bg-slate-100 hover:text-slate-800 disabled:cursor-not-allowed disabled:opacity-50 dark:border-slate-700 dark:bg-slate-900/90 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white"
        >
          <X size={18} />
        </button>
        <div className="overflow-y-auto p-6 pr-14 sm:p-9 sm:pr-16 lg:p-10">
          <div className="flex items-start gap-4">
            <div
              className="grid size-12 shrink-0 place-items-center rounded-2xl text-white shadow-lg shadow-violet-600/20"
              style={{ backgroundColor: form.color }}
            >
              <Plus size={27} strokeWidth={2.8} />
            </div>
            <div>
              <h1
                id="create-workspace-title"
                className="text-2xl font-bold tracking-tight text-slate-950 dark:text-white sm:text-3xl"
              >
                Create a Workspace
              </h1>
              <p className="mt-1 text-sm leading-6 text-slate-500 dark:text-slate-400">
                Bring your team together and organize work in one place.
              </p>
            </div>
          </div>

          {notice && (
            <div
              role="status"
              aria-live="polite"
              className={`mt-6 rounded-xl border px-4 py-3 text-sm ${noticeStyle[notice.type]}`}
            >
              <p>{notice.message}</p>
              {notice.type === "error" &&
                createdWorkspace === null &&
                notice.message.includes("Sign in") && (
                  <Link
                    to="/login"
                    className="mt-1 inline-block font-semibold underline underline-offset-2"
                  >
                    Go to sign in
                  </Link>
                )}
            </div>
          )}

          {createdWorkspace ? (
            <div className="mt-8 rounded-2xl border border-slate-200 bg-slate-50 p-5 dark:border-slate-700 dark:bg-slate-800/60">
              <div className="flex items-center gap-3">
                <span
                  className="grid size-11 place-items-center rounded-xl text-white"
                  style={{ backgroundColor: createdWorkspace.color }}
                >
                  {(() => {
                    const CreatedIcon =
                      iconOptions.find(
                        (option) => option.value === createdWorkspace.icon,
                      )?.Icon || Briefcase;
                    return <CreatedIcon size={20} />;
                  })()}
                </span>
                <div>
                  <h2 className="font-semibold text-slate-900 dark:text-white">
                    {createdWorkspace.name}
                  </h2>
                  <p className="text-sm text-slate-500 dark:text-slate-400">
                    Your workspace is ready.
                  </p>
                </div>
              </div>
              <div className="mt-5 flex flex-wrap gap-3">
                {pendingInvites.length > 0 && (
                  <button
                    type="button"
                    onClick={retryInvitations}
                    disabled={isSubmitting}
                    className="inline-flex h-11 items-center gap-2 rounded-xl border border-violet-200 bg-white px-4 text-sm font-semibold text-violet-700 transition hover:bg-violet-50 disabled:cursor-not-allowed disabled:opacity-60 dark:border-violet-800 dark:bg-slate-900 dark:text-violet-300 dark:hover:bg-violet-950/40"
                  >
                    <Send size={16} />
                    Retry failed invitations
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => navigate("/workspace/overview")}
                  className="inline-flex h-11 items-center gap-2 rounded-xl bg-violet-600 px-4 text-sm font-semibold text-white transition hover:bg-violet-700"
                >
                  Open workspace
                  <Check size={16} />
                </button>
              </div>
            </div>
          ) : (
            <form className="mt-7 space-y-5" onSubmit={submitForm}>
              <div>
                <label
                  htmlFor="workspace-name"
                  className="mb-2 block text-sm font-semibold text-slate-800 dark:text-slate-200"
                >
                  Workspace name
                </label>
                <input
                  id="workspace-name"
                  name="name"
                  value={form.name}
                  onChange={updateForm}
                  maxLength={100}
                  required
                  placeholder="e.g. Product Design Team"
                  className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3.5 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-violet-500 focus:ring-4 focus:ring-violet-500/10 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                />
              </div>

              <div>
                <label
                  htmlFor="workspace-description"
                  className="mb-2 block text-sm font-semibold text-slate-800 dark:text-slate-200"
                >
                  Workspace description
                </label>
                <textarea
                  id="workspace-description"
                  name="description"
                  value={form.description}
                  onChange={updateForm}
                  maxLength={500}
                  rows={3}
                  placeholder="What will your team work on?"
                  className="w-full resize-y rounded-xl border border-slate-200 bg-white px-3.5 py-3 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-violet-500 focus:ring-4 focus:ring-violet-500/10 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                />
              </div>

              <div>
                <div className="mb-2 flex items-center gap-2 text-sm font-semibold text-slate-800 dark:text-slate-200">
                  <Palette size={17} className="text-violet-600" />
                  Workspace icon / color
                </div>
                <div className="flex flex-wrap items-center gap-3">
                  <label className="sr-only" htmlFor="workspace-icon">
                    Workspace icon
                  </label>
                  <span
                    className="grid size-10 place-items-center rounded-xl text-white"
                    style={{ backgroundColor: form.color }}
                    aria-hidden="true"
                  >
                    <Icon size={19} />
                  </span>
                  <select
                    id="workspace-icon"
                    name="icon"
                    value={form.icon}
                    onChange={updateForm}
                    className="h-10 min-w-32 rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-700 outline-none focus:border-violet-500 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200"
                  >
                    {iconOptions.map(({ value, label }) => (
                      <option key={value} value={value}>
                        {label}
                      </option>
                    ))}
                  </select>
                  <span className="hidden h-8 w-px bg-slate-200 sm:block dark:bg-slate-700" />
                  <div className="flex items-center gap-2.5">
                    {colorOptions.map(({ value, label }) => (
                      <button
                        key={value}
                        type="button"
                        aria-label={`${label} workspace color`}
                        aria-pressed={form.color === value}
                        onClick={() =>
                          setForm((currentForm) => ({
                            ...currentForm,
                            color: value,
                          }))
                        }
                        className={`grid size-7 place-items-center rounded-full transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-600 ${
                          form.color === value
                            ? "ring-2 ring-slate-400 ring-offset-2 dark:ring-slate-300 dark:ring-offset-slate-900"
                            : "hover:scale-110"
                        }`}
                        style={{ backgroundColor: value }}
                      >
                        {form.color === value && (
                          <Check size={14} className="text-white" />
                        )}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <fieldset>
                <legend className="mb-2 flex items-center gap-2 text-sm font-semibold text-slate-800 dark:text-slate-200">
                  <Eye size={17} className="text-violet-600" />
                  Workspace visibility
                </legend>
                <div className="flex flex-wrap gap-5">
                  <label className="inline-flex cursor-pointer items-center gap-2 text-sm text-slate-700 dark:text-slate-300">
                    <input
                      type="radio"
                      name="visibility"
                      value="private"
                      checked={form.visibility === "private"}
                      onChange={updateForm}
                      className="size-4 accent-violet-600"
                    />
                    <LockKeyhole size={15} />
                    Private
                    <span className="sr-only">Members only</span>
                  </label>
                  <label className="inline-flex cursor-pointer items-center gap-2 text-sm text-slate-700 dark:text-slate-300">
                    <input
                      type="radio"
                      name="visibility"
                      value="public"
                      checked={form.visibility === "public"}
                      onChange={updateForm}
                      className="size-4 accent-violet-600"
                    />
                    <Globe2 size={15} />
                    Public
                    <span className="sr-only">
                      Anyone can view workspace details only
                    </span>
                  </label>
                </div>
                <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
                  {form.visibility === "private"
                    ? "Only workspace members can view its details."
                    : "Anyone can view workspace details; membership is still required to collaborate."}
                </p>
              </fieldset>

              <div>
                <label
                  htmlFor="workspace-status"
                  className="mb-2 block text-sm font-semibold text-slate-800 dark:text-slate-200"
                >
                  Workspace status
                </label>
                <select
                  id="workspace-status"
                  name="status"
                  value={form.status}
                  onChange={updateForm}
                  className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-700 outline-none focus:border-violet-500 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200 sm:max-w-xs"
                >
                  <option value="active">Active</option>
                  <option value="inactive">Inactive</option>
                </select>
              </div>

              <div>
                <label
                  htmlFor="invite-email"
                  className="mb-2 flex items-center gap-2 text-sm font-semibold text-slate-800 dark:text-slate-200"
                >
                  <UsersRound size={17} className="text-violet-600" />
                  Invite team members
                </label>
                <div className="flex gap-2">
                  <input
                    id="invite-email"
                    type="email"
                    maxLength={50}
                    value={emailInput}
                    onChange={(event) => setEmailInput(event.target.value)}
                    onKeyDown={(event) => {
                      if (event.key === "Enter") {
                        event.preventDefault();
                        addInvite();
                      }
                    }}
                    placeholder="teammate@company.com"
                    className="h-11 min-w-0 flex-1 rounded-xl border border-slate-200 bg-white px-3.5 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-violet-500 focus:ring-4 focus:ring-violet-500/10 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                  />
                  <button
                    type="button"
                    onClick={addInvite}
                    disabled={!isValidEmail(emailInput.trim())}
                    className="inline-flex h-11 shrink-0 items-center gap-1.5 rounded-xl bg-violet-50 px-3.5 text-sm font-semibold text-violet-700 transition hover:bg-violet-100 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-violet-950/50 dark:text-violet-300 dark:hover:bg-violet-950"
                  >
                    <Plus size={17} />
                    Add
                  </button>
                </div>
                {inviteEmails.length > 0 && (
                  <ul className="mt-3 flex flex-wrap gap-2">
                    {inviteEmails.map((email) => (
                      <li
                        key={email}
                        className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 py-1 pl-3 pr-1.5 text-xs text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                      >
                        {email}
                        <button
                          type="button"
                          aria-label={`Remove ${email}`}
                          onClick={() =>
                            setInviteEmails((emails) =>
                              emails.filter((item) => item !== email),
                            )
                          }
                          className="grid size-5 place-items-center rounded-full text-slate-500 hover:bg-slate-200 hover:text-slate-800 dark:hover:bg-slate-700 dark:hover:text-white"
                        >
                          <X size={13} />
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              <div className="flex flex-col-reverse gap-3 border-t border-slate-100 pt-5 sm:flex-row sm:justify-end dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => navigate("/workspace/overview")}
                  className="h-11 rounded-xl border border-slate-200 px-5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-violet-600 px-5 text-sm font-semibold text-white shadow-lg shadow-violet-600/20 transition hover:bg-violet-700 disabled:cursor-wait disabled:opacity-70"
                >
                  {isSubmitting ? (
                    <>
                      <span className="size-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
                      Creating...
                    </>
                  ) : (
                    <>
                      <Sparkles size={16} />
                      Create Workspace
                    </>
                  )}
                </button>
              </div>
            </form>
          )}
        </div>

        <aside className="relative hidden min-h-full bg-violet-50 p-6 dark:bg-slate-800/70 lg:flex lg:items-center">
          <img
            src={workplaceIllustration}
            alt=""
            aria-hidden="true"
            className="h-full max-h-[660px] w-full rounded-2xl object-cover"
          />
          <div className="absolute inset-x-10 bottom-10 rounded-2xl border border-white/50 bg-white/90 p-5 shadow-lg backdrop-blur dark:border-slate-700/70 dark:bg-slate-900/90">
            <p className="text-sm font-semibold text-slate-900 dark:text-white">
              A shared space for great work
            </p>
            <p className="mt-1 text-sm leading-6 text-slate-600 dark:text-slate-300">
              Bring plans, people, and progress together in one place.
            </p>
          </div>
        </aside>
      </section>
    </div>
  );
};

export default WorkplaceForm;
