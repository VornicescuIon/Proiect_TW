const { Sequelize, DataTypes } = require('sequelize');
const sequelize = new Sequelize({ dialect: 'sqlite', storage: './database.sqlite' });

const Experience = sequelize.define('Experience', {
    punctPlecare: DataTypes.STRING,
    punctSosire: DataTypes.STRING,
    mijlocTransport: DataTypes.STRING,
    oraPlecare: DataTypes.STRING,
    durata: DataTypes.INTEGER,
    aglomerare: DataTypes.STRING,
    satisfactie: DataTypes.INTEGER, // 1-5 smiley faces
    observatii: DataTypes.TEXT,
    userId: DataTypes.INTEGER
});

module.exports = { Experience, sequelize };