const express = require('express');
const app = express();

const router = require('./routes.js');
const db = require('./services/dbservice.js');

const port = 3000;

app.use(express.urlencoded({ extended: true }));
app.use(express.json());

app.use(router);

db.connect()
.then(function (response) {
    console.log(response);

    app.listen(port, function () {
        console.log(`Server running on port ${port}`);
    });
})
.catch(function (error) {
    console.log(error.message);
});