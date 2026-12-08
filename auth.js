// const express = require('express')
// const cors = require('cors')
// const bcrypt = require('bcrypt')
// const jwt = require('jsonwebtoken')
// const { pool } = require('pg');

// const app = express();
// app.use(express.json())
// app.use(cors({origin:'*'}))
// app.use(express.urlencoded({extended:true}))

// const port = 8000;

// const jwt_secret = 'your_jwt_secret_here';

// const users = [];
// // sign up functionality
// app.get('/',(req,res)=>{
//   res.send('sign up functionality ')
// });

// app.post('/signup',async(req,res)=> {
//   const {username,password} = req.body;
//   if(!username || !password) {
//     return res.send({error:"required username and password "})
//   }
//   const cleanusername = username.trim();
//   if(!cleanusername) {
//     return res.send({error:"enter the username cleanly "})
//   };
//   if(password.length<4) {
//     return res.send({error:'password fiedlds atleast 4 chars '})
//   };
//   // existing user :
//   const existingUser = users.find((u) => u.username === cleanusername)
//   const existingUserDb = await pool.query('select * from users where userName = $1',[cleanusername])
//   if(existingUserDb.rows.length>0) {
//     return res.send({error:'user already found '})
//   }
//   try {
//     const hashedPassword = await bcrypt.hash(password, 10)
//     // insert the new user into the in-memory storage :
//     const result = await pool.query('insert into users(username,password)values(${cleanusername},${hashedPassword}) returning id,username,password,createdAt', [cleanUsername, hashedPassword])
//     const newUser = result.rows[0];
//     const NewUser = {
//       id:users.length+1,
//       username:cleanusername,
//       password:hashedPassword,
//       createdAt:new Date()
//     }
// users.push(NewUser);
// return res.json({
//   status : 201,
//   message:' User created Successfully ',
//   username:NewUser.username,
//   password:hashedPassword,
// })
//   } catch(error) {
//     console.log('error message ')
//   }
// })
// //  sign in functionality :
// app.post('/signin',async(req,res)=> {
//   const {username,password} = req.body;

//   if(!username || !password) {
//     return res.send({error:'required,name and password '})
//   }
//   const cleanusername = username.trim();
//   // find the user
//   const user = users.find((u)=>u.username === cleanusername)
//   if(!user) {
//     return res.send({error:'user not found '})
//   }
//   try {
//     const isMatch = await bcrypt.compare(password,user.password)
// if(!isMatch) {
//   return res.send({error:'password does not match '})
// }
// const token = jwt.sign({id:user.id,name:cleanusername,password:user.password},jwt_secret,{expiresIn:'1h'})
// res.json({
//   status:200,
//   message:'user login successfully ',
//   username: cleanusername,
//   password:user.password,
//   jwt:token
// })
//    } catch(error) {
//     console.log('error')
//    }
// })
// app.listen(port,()=>{
//   console.log(' port is runnign at local host 8000')
// })

// -- sign up functionality

require('dotenv').config();

const express = require('express');
const cors = require('cors');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const { Pool } = require('pg');

const app = express();
// Middleware
app.use(express.json());
app.use(cors({ origin: '*' }));
app.use(express.urlencoded({ extended: true }));

const port = 8000;

const JWT_SECRET = process.env.JWT_SECRET || 'your_jwt_secret_here';

// PostgreSQL connection
const pool = new Pool({
  database: 'postgres',
  host: 'localhost',
  password: process.env.DB_PASSWORD,
  port: 5432,
  user: 'postgres',
});
// Home route
app.get('/', (req, res) => {
  res.json({
    message: 'Signup and Signin functionality',
  });
});

// Signup API
app.post('/signup', async (req, res) => {
  const { username, password } = req.body;

  if (!username || !password) {
    return res.status(400).json({
      error: 'Username and password are required',
    });
  }

  const cleanUserName = username.trim();

  if (!cleanUserName) {
    return res.status(400).json({
      error: 'Enter a valid username',
    });
  }

  if (password.length < 4) {
    return res.status(400).json({
      error: 'Password must be at least 4 characters',
    });
  }

  try {
    // Check existing user
    const existingUser = await pool.query('SELECT id FROM users WHERE username = $1', [cleanUserName]);

    if (existingUser.rows.length > 0) {
      return res.status(409).json({
        error: 'User already registered',
      });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Insert user into database
    const result = await pool.query(
      `INSERT INTO users (username, passwordhash)
       VALUES ($1, $2)
       RETURNING id, username`,
      [cleanUserName, hashedPassword]
    );

    const newUser = result.rows[0];

    return res.status(201).json({
      message: 'User created successfully',
      user: newUser,
    });
  } catch (error) {
    console.log('Signup error:', error);

    return res.status(500).json({
      error: 'Internal server error',
    });
  }
});

// Signin API
app.post('/signin', async (req, res) => {
  const { username, password } = req.body;

  if (!username || !password) {
    return res.status(400).json({
      error: 'Username and password are required',
    });
  }

  const cleanUserName = username.trim();

  try {
    // Find user from database
    const result = await pool.query(
      `SELECT id, username, passwordhash
       FROM users
       WHERE username = $1`,
      [cleanUserName]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        error: 'User not found',
      });
    }

    const userData = result.rows[0];

    // Compare password
    const isMatch = await bcrypt.compare(password, userData.passwordhash);

    if (!isMatch) {
      return res.status(401).json({
        error: 'Password does not match',
      });
    }

    // Generate JWT token
    const token = jwt.sign(
      {
        id: userData.id,
        username: userData.username,
      },
      JWT_SECRET,
      { expiresIn: '1h' }
    );

    return res.status(200).json({
      message: 'User login successfully',
      token: token,
      username: userData.username,
    });
  } catch (error) {
    console.log('Signin error:', error);

    return res.status(500).json({
      error: 'Internal server error',
    });
  }
});

// Start server
app.listen(port, () => {
  console.log(`Server running at http://localhost:${port}`);
});
