require('dotenv').config();
const express = require('express');
const app = express();
app.use(express.json());
const cors = require('cors');
app.use(cors());
const morgan = require('morgan');
app.use(express.static('dist'));
const Person = require('./models/person');


morgan.token('body', function getBody (req, res) {
    return JSON.stringify(req.body);
})

app.use(morgan(function (tokens, req, res) {
    return [
        tokens.method(req, res),
        tokens.url(req, res),
        tokens.status(req, res),
        tokens.res(req, res, 'content-length'), '-',
        tokens['response-time'](req, res), 'ms',
        req.method === 'POST' ? tokens.body(req, res) : ''
    ].join(' ')
}))
// let people = [
//   {
//     name: 'Arto Hellas',
//     number: '040-123456',
//     id: '1',
//   },
//   {
//     name: 'Ada Lovelace',
//     number: '39-44-5323523',
//     id: '2',
//   },
//   {
//     name: 'Dan Abramov',
//     number: '12-43-234345',
//     id: '3',
//   },
//   {
//     name: 'Mary Poppendieck',
//     number: '39-23-6423122',
//     id: '4',
//   },
// ];

app.get('/api/persons', (req, res) => {
    Person.find({}).then(people => {
        res.json(people);
    })
})

app.get('/api/persons/:id', (req, res) => {
    const id = req.params.id;
    const person = people.find((p) => p.id === id);

    if (person) {
        res.json(person);
    } else {
        res.status(404).end();
    }
})

app.delete('/api/persons/:id', (req, res) => {
    const id = req.params.id;
    people = people.filter((p) => p.id !== id);

    res.status(204).end();
})

app.post('/api/persons', (req, res) => {
    const newPerson = req.body;
    if (!newPerson.name) {
        return res.status(400).json({
            error: 'name missing'
        })
    } else if (!newPerson.number) {
         return res.status(400).json({
            error: 'number missing'
        })
    }

    const existingName = people.find((p) => p.name === newPerson.name);
    if (existingName) return res.status(400).json({error: 'name must be unique'});
    newPerson.id = Math.floor(Math.random() * 1000) + 1;

    people = people.concat(newPerson);
    res.json(newPerson);
})

app.get('/info', (req, res) => {
    res.send(`Phonebook has info for ${people.length} people\n\n${new Date()}`);
});

const PORT = process.env.PORT
app.listen(PORT, () => {
    console.log(`server is running on ${PORT}`);
})