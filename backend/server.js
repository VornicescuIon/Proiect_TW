const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const { Sequelize, DataTypes } = require('sequelize');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const app = express();
const SECRET_KEY = "universitate_2026";

app.use(cors());
app.use(bodyParser.json());

const sequelize = new Sequelize({ dialect: 'sqlite', storage: './database.sqlite' });

// MODELE
const User = sequelize.define('User', {
    email: { type: DataTypes.STRING, unique: true, allowNull: false },
    password: { type: DataTypes.STRING, allowNull: false }
});

const Experience = sequelize.define('Experience', {
    punctPlecare: DataTypes.STRING,
    punctSosire: DataTypes.STRING,
    mijlocTransport: DataTypes.STRING,
    oraPlecare: DataTypes.STRING,  
    durata: DataTypes.INTEGER,    
    aglomerare: DataTypes.STRING,  
    observatii: DataTypes.TEXT,
    satisfactie: DataTypes.INTEGER,
    userId: DataTypes.INTEGER 
});

sequelize.sync();


const authenticateToken = (req, res, next) => {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];
    if (!token) return res.sendStatus(401);
    jwt.verify(token, SECRET_KEY, (err, user) => {
        if (err) return res.sendStatus(403);
        req.user = user;
        next();
    });
};

// RUTE
app.post('/api/register', async (req, res) => {
    try {
        const hashedPassword = await bcrypt.hash(req.body.password, 10);
        await User.create({ email: req.body.email, password: hashedPassword });
        res.json({ message: "OK" });
    } catch (e) { res.status(400).json({ error: "Email existent" }); }
});

app.post('/api/login', async (req, res) => {
    const user = await User.findOne({ where: { email: req.body.email } });
    if (user && await bcrypt.compare(req.body.password, user.password)) {
        const token = jwt.sign({ id: user.id, email: user.email }, SECRET_KEY);
        res.json({ token });
    } else { res.status(401).send(); }
});

app.get('/api/experiences', async (req, res) => {
    const data = await Experience.findAll();
    res.json(data);
});

app.post('/api/experiences', authenticateToken, async (req, res) => {
    const exp = await Experience.create({ ...req.body, userId: req.user.id });
    res.json(exp);
});

// VERIFICARE STRICTĂ: Doar posesorul poate modifica
app.put('/api/experiences/:id', authenticateToken, async (req, res) => {
    const exp = await Experience.findByPk(req.params.id);
    if (!exp || exp.userId !== req.user.id) return res.status(403).send("Neautorizat");
    await exp.update(req.body);
    res.json(exp);
});

// VERIFICARE STRICTĂ: Doar posesorul poate șterge
app.delete('/api/experiences/:id', authenticateToken, async (req, res) => {
    const exp = await Experience.findByPk(req.params.id);
    if (!exp || exp.userId !== req.user.id) return res.status(403).send("Neautorizat");
    await exp.destroy();
    res.json({ message: "Șters" });
});

app.listen(5000);