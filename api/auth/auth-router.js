const express = require('express')
const router = express.Router()
const bcrypt = require('bcryptjs')
const Users = require('../users/users-model')
const { checkUsernameFree, checkUsernameExists, checkPasswordLength } = require('./auth-middleware')

router.post('/register', checkUsernameFree, checkPasswordLength, async (req, res, next) => {
  try {
    const { username, password } = req.body
    const hash = bcrypt.hashSync(password, 8)
    const user = await Users.add({ username, password: hash })
    res.status(201).json(user)
  } catch (err) {
    next(err)
  }
})

router.post('/login', checkUsernameExists, async (req, res, next) => {
  try {
    const { password } = req.body
    if (bcrypt.compareSync(password, req.user.password)) {
      req.session.user = req.user
      res.json({ message: `Welcome ${req.user.username}!` })
    } else {
      res.status(401).json({ message: 'Invalid credentials' })
    }
  } catch (err) {
    next(err)
  }
})

router.get('/logout', (req, res) => {
  if (req.session && req.session.user) {
    req.session.destroy((err) => {
      if (err) {
        res.json({ message: 'Logout failed' })
      } else {
        res.json({ message: 'Logged out' })
      }
    })
  } else {
    res.json({ message: 'No session' })
  }
})

module.exports = router
