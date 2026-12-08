const jwt = require('jsonwebtoken')

const generateToken = (payload) => {
  if (!payload || typeof payload !== 'object' || Array.isArray(payload)) {
    throw new TypeError('Token payload must be an object.')
  }

  const secret = process.env.JWT_SECRET
  if (!secret || secret === 'replace-with-a-long-random-secret') {
    throw new Error('Set JWT_SECRET to a strong, private value before generating tokens.')
  }

  return jwt.sign(payload, secret, {
    expiresIn: process.env.JWT_EXPIRES_IN || '1d',
  })
}

module.exports = generateToken
