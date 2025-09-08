require('dotenv').config(); 

const express = require('express');
const pino = require('pino-http')();
const { setup } = require('./database/database');
const dbService = require('./src/services/db.service');
const errorHandler = require('./src/middleware/errorHandler');

const apiRoutes = require('./src/routes/api.routes');
const redirectRoutes = require('./src/routes/redirect.routes');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(pino);
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
async function main() {
    try {
        const db = await setup();
        dbService.setDb(db);
        app.use('/', redirectRoutes);
        app.use('/', apiRoutes);     
        app.use((req, res) => {
            res.status(404).json({ error: 'Resource not found.' });
        });
        app.use(errorHandler);

        app.listen(PORT, () => {
            console.log(`Server is running on http://localhost:${PORT}`);
        });
    } catch (err) {
        console.error('Failed to start the server:', err);
        process.exit(1);
    }
}

main();