const express = require('express');
const cors = require('cors');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');

const app = express();

app.use(express.json());
app.use(cors({origin:'*'}));
app.use(express.urlencoded({extended:true}))

const jwt_secretKey = "new jwt secret key"

const port = 5000;
const users = [];
app.get('/',(req,res)=>{
  res.json('sign up and functionality and Sign in functionality ')
})
app.post('/signup',async(req,res)=>{
  const {username,password} = req.body;
  if(!username || !password) {
    res.json({error: 'password name username are required '})
  };
if(password.length<4) {
  res.json('password must be atleast 4 digits ')
}

  const cleanusername = username.trim();
  // --- find the existing user name ----
  const existingUser  = users.find((u)=>u.username== cleanusername);
  if(existingUser) {
    res.json('user already registered')
  }
try {
  const hashedPassWord = await bcrypt.hash(password,10)
  const newUser = {
    id :users.length+1,
    username : cleanusername,
    password : hashedPassWord,
    createdAt : new Date(),
  }
  users.push(newUser)
  return res.json({
    message:'New user created Successfully',
    user : {
      id:newUser.id,
      name:newUser.username,
      password:newUser.password,
      createdAt:newUser.createdAt
    }
  })

} catch (error) {
  console.log('pass the error message ')
}

})

app.listen(port,()=> {
  console.log(`localhost is running at ${port}`)
})
