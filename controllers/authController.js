const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const user = require("../Model/users");
require("dotenv").config()

// Signup controller
async function signup(req, res) {
  try {
    const { first_name, last_name, username, email, password } = req.body;

    // hash the password using bcrypt before saving
    const hashedPwd = await bcrypt.hash(password, 10);

    const new_user = {
      first_name: first_name,
      last_name: last_name,
      username: username,
      email: email,
      password: hashedPwd
    }

    // create the user with the hashed password
    const created = await user.create(new_user);
    const userObj = created.toObject();
    delete userObj.password;

    res.status(201).json({ 
      message: "User created successfully!",
      data: userObj 
    });

  } catch (error) {
    if (error.code === 11000) {
      res.status(400).json({ error: "Email or username already in use" });
    } else {
      res.status(500).json({ error: error.message });
    }
  }
};

// Signin controller
async function signin(req, res) {
  try {
    const { email, password } = req.body;

    // find the user by email
    const user_info = await user.findOne({email: email});
    // if no user found, return 401 "invalid credentials"
    if (!user_info) {
      res.status(401).send("Email or password incorrect!")
      return;
    }
    // compare submitted password against stored hash using bcrypt.compare
    const pwdCheck = await bcrypt.compare(password, user_info.password)
    if (!pwdCheck) {
      res.status(401).send("Email or password incorrect!")
    } else {
      const token = jwt.sign(
        { userId: user_info._id},
        process.env.JWT_SECRET,
        { expiresIn: "1h" } 
      )
      res.status(200).json({
        message: "Sign-in successful!",
        data: {
          email: user_info.email,
          token: token
        }
      });
    }
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

module.exports = {
    signup,
    signin
}