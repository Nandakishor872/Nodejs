// const express = require('express');
// const cors = require('cors');
// const bcrypt = require('bcrypt');

// const app = express();

// app.use(express.json());
// app.use(cors({ origin: '*' }));
// app.use(express.urlencoded({ extended: true }));
// const port = 5000;

// app.get('/', (req, res) => {
//   res.send({
//     message: 'sign up and sign in functionality',
//   });
// });
// // --sign up functionality
// const users = [];
// app.post('/signup', async (req, res) => {
//   const { username, password } = req.body;
//   if (!username || !password) {
//     return res.status(400).json({ error: 'required username and Password' });
//   }
//   const cleanUsername = username.trim();
//   if (!cleanUsername) {
//     return res.status(400).json('Enter the user name in correct');
//   }
//   if (password.length < 6) {
//     return res.status(400).json({ error: 'enter the password atleast 6 charactes ' });
//   }
//   // --- if user is already exist ----
//   const existingUser = users.find((u) => u.username == cleanUsername);
//   if (existingUser) {
//     return res.status(400).json({ error: 'user already exist ' });
//   }
//   try {
//     const hashedPassword = await bcrypt.hash(password, 10);
//     const newUser = {
//       id: users.length + 1,
//       username: cleanUsername,
//       password: hashedPassword,
//       createdAt: new Date(),
//     };
//     return res.status(201).json({
//       message: 'New user created Successfully',
//       user: {
//         id: newUser.id,
//         username: newUser.username,
//         password: newUser.password,
//         createdAt: newUser.createdAt,
//       },
//     });
//   } catch (error) {
//     console.log('sign up error', error);
//   }
// });

// // --- sign in functionality -----
// app.post('/login', async (req, res) => {
//   const { username, password } = req.body;

//   if (!username || !password) {
//     return res.json({ error: 'required username and Password' });
//   }
//   const cleanUsername = username.trim();
//   // -- check the user is already have credentials
//   const user = users.find((u) => u.username == cleanUsername);
//   if (!user) {
//     return res.json({ error: 'Already have account ' });
//   }
//   try {
//     const isMatch = await bcrypt.compare(password, user.password);
//     if (!isMatch) {
//       return res.json({ error: 'password does not match ' });
//     }
//     return res.json({
//       message: 'user login successfully',
//       user: {
//         id: user.id,
//         username: user.username,
//         password: user.password,
//       },
//     });
//   } catch (error) {
//     console.log({ error: 'show the error message' });
//   }
// });
// app.listen(port, () => {
//   console.log(`server is running at ${port}`);
// });

const express = require('express');
const cors = require('cors');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');

const JWT_SECRET =
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6MSwidXNlcm5hbWUiOiJOYW5kYSIsImlhdCI6MTc5NTUxNTc0MSwiZXhwIjoxNzk1NTIyOTQxfQ.kaQigYvIl3ULz-Au5atr-kUpas9aXMUtZWOjb27_B4k'; // Replace with a strong secret in production

const app = express();

app.use(express.json());
app.use(cors({ origin: '*' }));
app.use(express.urlencoded({ extended: true }));

const port = 5000;

app.get('/', (req, res) => {
  res.json({
    message: 'sign up and sign in functionality',
  });
});

// In-memory user storage
const users = [];

// -- Sign up functionality --
app.post('/signup', async (req, res) => {
  const { username, password } = req.body;

  if (!username || !password) {
    return res.status(400).json({ error: 'Username and password are required' });
  }

  const cleanUsername = username.trim();
  if (!cleanUsername) {
    return res.status(400).json({ error: 'Enter a valid username' });
  }

  if (password.length < 4) {
    return res.status(400).json({ error: 'Password must be at least 4 characters' });
  }

  const existingUser = users.find((u) => u.username === cleanUsername);
  if (existingUser) {
    return res.status(409).json({ error: 'User already exists' });
  }

  try {
    const hashedPassword = await bcrypt.hash(password, 10);
    const newUser = {
      id: users.length + 1,
      username: cleanUsername,
      password: hashedPassword,
      createdAt: new Date(),
    };

    users.push(newUser);

    return res.status(201).json({
      message: 'New user created successfully',
      user: {
        id: newUser.id,
        username: newUser.username,
        createdAt: newUser.createdAt,
      },
    });
  } catch (error) {
    console.log('sign up error', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
});

// -- Sign in functionality --
app.post('/login', async (req, res) => {
  const { username, password } = req.body;

  if (!username || !password) {
    return res.status(400).json({ error: 'Username and password are required' });
  }

  const cleanUsername = username.trim();
  //  find the user in the in-memory storage
  const user = users.find((u) => u.username === cleanUsername);
  if (!user) {
    return res.status(401).json({ error: 'User not found' });
  }

  try {
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ error: 'Password does not match' });
    }

    const token = jwt.sign({ id: user.id, username: user.username }, JWT_SECRET, { expiresIn: '2h' });

    return res.status(200).json({
      message: 'User login successfully',
      token: token,
      user: {
        id: user.id,
        username: user.username,
      },
    });
  } catch (error) {
    console.log('login error', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
});









// --- sign up functionality --------------
app.post('/login', async (req, res) => {
  const { username, password } = req.body;
  if (!username || !password) {
    return res.json({ error: 'enter the usernmae and password ' });
  }
  const cleanusername = username.trim();

  const user = users.find((u) => u.username == cleanusername);
  // -- if not user
  if (!user) {
    return res.json({ error: 'user not found ' });
  }
  const isMatch = await bcrypt.compare(password, user.password);
  if (!isMatch) {
    return res.json({ error: 'password not match ' });
  }
const token = jwt.sign({ id: user.id, name: user.username }, jwt_secretKey, { expiresIn: '1h' });
  return res.send({
    message: 'user login Successfully',
    token: token,
    user: {
      id: user.id,
      username: user.username,
      // password: user.password,
      createdAt: user.createdAt,
    },
  });
});
app.listen(port, () => {
  console.log(`Server is running at ${port}`);
});
