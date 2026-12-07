const express = require('express')
const cors = require('cors')
const bcrypt = require('bcrypt')
const jwt = require('jsonwebtoken')
const { pool } = require('pg');

const app = express();
app.use(express.json())
app.use(cors({origin:'*'}))
app.use(express.urlencoded({extended:true}))

const port = 8000;

const jwt_secret = 'your_jwt_secret_here';

const users = [];
// sign up functionality
app.get('/',(req,res)=>{
  res.send('sign up functionality ')
});

app.post('/signup',async(req,res)=> {
  const {username,password} = req.body;
  if(!username || !password) {
    return res.send({error:"required username and password "})
  }
  const cleanusername = username.trim();
  if(!cleanusername) {
    return res.send({error:"enter the username cleanly "})
  };
  if(password.length<4) {
    return res.send({error:'password fiedlds atleast 4 chars '})
  };
  // existing user :
  const existingUser = users.find((u) => u.username === cleanusername)
  const existingUserDb = await pool.query('select * from users where userName = $1',[cleanusername])
  if(existingUserDb.rows.length>0) {
    return res.send({error:'user already found '})
  }
  try {
    const hashedPassword = await bcrypt.hash(password, 10)
    // insert the new user into the in-memory storage :
    const result = await pool.query('insert into users(username,password)values(${cleanusername},${hashedPassword}) returning id,username,password,createdAt', [cleanUsername, hashedPassword])
    const newUser = result.rows[0];
    const NewUser = {
      id:users.length+1,
      username:cleanusername,
      password:hashedPassword,
      createdAt:new Date()
    }
users.push(NewUser);
return res.json({
  status : 201,
  message:' User created Successfully ',
  username:NewUser.username,
  password:hashedPassword,
})
  } catch(error) {
    console.log('error message ')
  }
})
//  sign in functionality :
app.post('/signin',async(req,res)=> {
  const {username,password} = req.body;

  if(!username || !password) {
    return res.send({error:'required,name and password '})
  }
  const cleanusername = username.trim();
  // find the user
  const user = users.find((u)=>u.username === cleanusername)
  if(!user) {
    return res.send({error:'user not found '})
  }
  try {
    const isMatch = await bcrypt.compare(password,user.password)
if(!isMatch) {
  return res.send({error:'password does not match '})
}
const token = jwt.sign({id:user.id,name:cleanusername,password:user.password},jwt_secret,{expiresIn:'1h'})
res.json({
  status:200,
  message:'user login successfully ',
  username: cleanusername,
  password:user.password,
  jwt:token
})
   } catch(error) {
    console.log('error')
   }
})
app.listen(port,()=>{
  console.log(' port is runnign at local host 8000')
})
