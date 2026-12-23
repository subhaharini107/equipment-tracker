const express=require('express');
const db=require('./db');

const app=express();
app.use(express.json());
app.use(express.static('public'));

//to list all item
app.get('/equipment',(req,res)=>{
    const items=db.prepare('SELECT * FROM equipment ORDER BY id').all();
    res.json(items);
});

const STATUSES = ['Available', 'In Use', 'Maintenance', 'Faulty'];
//add equipment
app.post('/equipment',(req,res)=>{
    const{name,type,status='Available'}=req.body||{};
    if(!name?.trim()||!type?.trim()){
        return res.status(400).json({error:'Name and type are required'});
    }
    if(!STATUSES.includes(status)){
        return res.status(400).json({error:'Invalid Status'});
    }
    const result=db.prepare('INSERT INTO equipment(name,type,status) VALUES (?,?,?)')
    .run(name.trim(),type.trim(),status);
    const item=db.prepare('SELECT * FROM equipment WHERE id=?')
    .get(result.lastInsertRowid);
    res.status(201).json(item);
})

app.listen(3000,()=>{
    console.log('Server running on http://localhost:3000');
})