const request = require('request');
const mongoose = require('mongoose');
const passport = require('passport');
const bcrypt = require('bcrypt');
const User = mongoose.model('User'); // Use your existing User model

const apiOptions = {
  server : 'http://localhost:3000'
};
if (process.env.NODE_ENV === 'production') {
  apiOptions.server = 'https://myproject-kab7.onrender.com';
}

const _renderHomepage = function(req, res, responseBody){
  res.render('data', {
    pageHeader: {
      title: 'the vanity vault'
    },
    data: responseBody,
    user: req.user
  });
};

/* GET 'data' page - PROTECTED */
const data = function(req, res){
  if (!req.isAuthenticated()) {
    return res.redirect('/login');
  }

  const path = '/api/products';
  const requestOptions = {
    url : apiOptions.server + path,
    method : 'GET',
    json : {},
    qs : {
    }
  };
  request(
    requestOptions,function(err, response, body) {
      _renderHomepage(req, res, body);
    }
  );
};

/* GET 'about' page */
const about = function(req, res){
  res.render('about', {
    title: 'About Us',
    user: req.user
  });
};

/* GET 'login' page */
const login = function(req, res){
  if (req.isAuthenticated()) {
    return res.redirect('/data');
  }

  res.render('login', {
    title: 'Login',
    user: req.user,
    error: (req.flash && req.flash('error')) ? req.flash('error')[0] : undefined
  });
};

/* POST 'login' processing */
const doLogin = function(req, res, next){
  passport.authenticate('local', (err, user, info) => {
    if (err) {
      console.error(err);
      return res.render('login', {
        title: 'Login',
        user: req.user,
        error: 'Server error occurred'
      });
    }

    if (!user) {
      return res.render('login', {
        title: 'Login',
        user: req.user,
        error: info && info.message ? info.message : 'Invalid email or password',
        email: req.body.email
      });
    }

    req.login(user, (err) => {
      if (err) {
        console.error(err);
        return res.render('login', {
          title: 'Login',
          user: req.user,
          error: 'Login failed. Please try again.'
        });
      }

      req.session.save((err) => {
        if (err) {
          console.error(err);
          return res.render('login', {
            title: 'Login',
            user: req.user,
            error: 'Session error occurred'
          });
        }
        return res.redirect('/data');
      });
    });
  })(req, res, next);
};

/* GET 'register' page */
const register = function(req, res){
  if (req.isAuthenticated()) {
    return res.redirect('/data');
  }

  res.render('index', {
    title: 'Register',
    user: req.user,
    error: (req.flash && req.flash('error')) ? req.flash('error')[0] : undefined,
    formData: {}
  });
};

/* POST 'register' processing */
const doRegister = async function(req, res, next){
  try {
    const { forename, surname, email, telNo, password } = req.body;

    // Check if user already exists
    const existingUser = await User.findOne({ email: email.toLowerCase() });
    if (existingUser) {
      return res.render('index', {
        title: 'Register',
        user: req.user,
        error: 'User already exists with this email',
        formData: req.body
      });
    }

    // Hash password
    const saltRounds = 10;
    const hashedPassword = await bcrypt.hash(password, saltRounds);

    // Create new user
    const newUser = new User({
      forename: forename.trim(),
      surname: surname.trim(),
      email: email.toLowerCase(),
      telNo: telNo.trim(),
      password: hashedPassword
    });

    await newUser.save();

    // Auto-login after registration
    req.login(newUser, (err) => {
      if (err) {
        console.error(err);
        return res.redirect('/login');
      }

      req.session.save((err) => {
        if (err) {
          console.error(err);
          return res.redirect('/login');
        }
        res.redirect('/data');
      });
    });

  } catch (err) {
    console.error(err);
    res.render('index', {
      title: 'Register',
      user: req.user,
      error: 'Registration failed. Please try again.',
      formData: req.body
    });
  }
};

/* Logout function */
const logout = function(req, res, next) {
  // passport 0.6 logout supports callback
  req.logout((err) => {
    if (err) {
      console.error(err);
      return next(err);
    }
    req.session.save((err) => {
      if (err) {
        console.error(err);
        return next(err);
      }
      res.redirect('/');
    });
  });
};

module.exports = {
  data,
  about,
  login,
  register,
  doLogin,
  doRegister,
  logout
};