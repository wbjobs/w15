const router = require('express').Router()
const bcrypt = require('bcryptjs')
const Users = require('../users/users-model')
const {
  checkUsernameFree,
  checkUsernameExists,
  checkPasswordLength,
} = require('./auth-middleware')

/**
  1 [POST] /api/auth/register { "username": "sue", "password": "1234" }

  response:
  status 200
  {
    "user_id": 2,
    "username": "sue"
  }
 */
router.post('/register', checkUsernameFree, checkPasswordLength, async (req, res, next) => {
  try {
    const { username, password } = req.body
    const hash = bcrypt.hashSync(password, 8)
    const newUser = await Users.add({ username, password: hash })
    res.status(200).json(newUser)
  } catch (err) {
    next(err)
  }
})

/**
  2 [POST] /api/auth/login { "username": "sue", "password": "1234" }

  response:
  status 200
  {
    "message": "Welcome sue!"
  }
 */
router.post('/login', checkUsernameExists, async (req, res, next) => {
  try {
    const { password } = req.body
    if (bcrypt.compareSync(password, req.user.password)) {
      req.session.user = { user_id: req.user.user_id, username: req.user.username }
      res.status(200).json({ message: `Welcome ${req.user.username}!` })
    } else {
      res.status(401).json({ message: 'Invalid credentials' })
    }
  } catch (err) {
    next(err)
  }
})

/**
  3 [GET] /api/auth/logout

  response for logged-in users:
  status 200
  {
    "message": "logged out"
  }

  response for not-logged-in users:
  status 200
  {
    "message": "no session"
  }
 */
router.get('/logout', (req, res, next) => {
  if (req.session && req.session.user) {
    req.session.destroy(err => {
      if (err) {
        next(err)
      } else {
        res.status(200).json({ message: 'logged out' })
      }
    })
  } else {
    res.status(200).json({ message: 'no session' })
  }
})

module.exports = router
