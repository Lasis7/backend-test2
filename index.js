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

app.get('/api/persons/:id', (req, res, next) => {
   Person.findById(req.params.id).then(person => {
    res.json(person)
   }).catch(err => next(err))
})

app.delete('/api/persons/:id', (req, res, next) => {
    Person.findByIdAndDelete(req.params.id).then(deleted => {
        res.json(deleted);
    }).catch(err => next(err))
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
    const person = new Person({
        name: newPerson.name,
        number: newPerson.number,
    })
    person.save(person).then((savedPerson) => {
        res.json(savedPerson);
    }) 
})

app.put('/api/persons/:id', (req, res, next) => {
    const id = req.params.id
    const updatedNumber = req.body.number;
    Person.updateOne({ _id: id }, {$set: {number: updatedNumber}}).then(updatedPerson => {
        res.json(updatedPerson);
    }).catch(err => next(err))
})

app.get('/info', (req, res) => {
    Person.countDocuments({}).then((result) => {
    res.send(`Phonebook has info for ${result} people\n\n${new Date()}`);
    })
});

const unknownEndpoint = (request, response) => {
  response.status(404).send({ error: 'unknown endpoint' })
}

app.use(unknownEndpoint)

const errorHandler = (error, request, response, next) => {
  console.error(error.message)

  if (error.name === 'CastError') {
    return response.status(400).send({ error: 'malformatted id' })
  }

  next(error)
}

app.use(errorHandler);


const PORT = process.env.PORT
app.listen(PORT, () => {
    console.log(`server is running on ${PORT}`);
})