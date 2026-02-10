
import express from 'express';
import pokemon from './schema/pokemon.js';
import './connect.js';
import cors from 'cors';

const app = express();
app.use(cors());
app.use(express.json());
app.use('/assets', express.static('assets'));

// POST
app.post('/pokemons', async (req, res) => {
  try {
    const novoPokemon = new pokemon(req.body);
    await novoPokemon.save();
    res.status(201).json(novoPokemon);
  } catch (error) {
    res.status(400).json({ error: 'Erro ao adicionar Pokémon', details: error.message });
  }
});

// PUT ID
app.put('/pokemons/:id', async (req, res) => {
  try {
    const pokeId = parseInt(req.params.id, 10);
    const pokeAtualizado = await pokemon.findOneAndUpdate(
      { id: pokeId },
      req.body,
      { new: true, runValidators: true }
    );
    if (pokeAtualizado) {
      res.json(pokeAtualizado);
    } else {
      res.status(404).json({ error: 'Pokemon não encontrado' });
    }
  } catch (error) {
    res.status(400).json({ error: 'Erro ao modificar Pokémon', details: error.message });
  }
});

// DELETE ID
app.delete('/pokemons/:id', async (req, res) => {
  try {
    const pokeId = parseInt(req.params.id, 10);
    const pokeRemovido = await pokemon.findOneAndDelete({ id: pokeId });
    if (pokeRemovido) {
      res.json({ message: 'Pokemon removido com sucesso' });
    } else {
      res.status(404).json({ error: 'Pokemon não encontrado' });
    }
  } catch (error) {
    res.status(500).json({ error: 'Erro ao remover Pokémon', details: error.message });
  }
});

// GET pokemons by multiple filters (query params)
app.get('/pokemons/search', async (req, res) => {
  const { name, id, type } = req.query;
  let filtro = {};
  if (name) {
    filtro.$or = [
      { "name.english": { $regex: `^${name}$`, $options: 'i' } },
      { "name.japanese": { $regex: `^${name}$`, $options: 'i' } },
      { "name.chinese": { $regex: `^${name}$`, $options: 'i' } },
      { "name.french": { $regex: `^${name}$`, $options: 'i' } }
    ];
  }
  if (id) filtro.id = Number(id);
  if (type) filtro.type = type;
  try {
    const pokemons = await pokemon.find(filtro);
    res.json(pokemons);
  } catch (error) {
    res.status(500).json({ error: 'Internal Server Error' });
  }
});

// GET all pokemons
app.get('/pokemons', async (req, res) => {
  try {
    const pokemons = await pokemon.find({});
    res.json(pokemons);
  } catch (error) {
    res.status(500).json({ error: 'Internal Server Error' });
  }
});

// GET pokemon by id
app.get('/pokemons/:id', async (req, res) => {
  try {
    const pokeId = parseInt(req.params.id, 10);
    const poke = await pokemon.findOne({ id: pokeId });
    if (poke) {
      res.json(poke);
    } else {
      res.status(404).json({ error: 'Pokemon not found' });
    }
  } catch (error) {
    res.status(500).json({ error: 'Internal Server Error' });
  }
});

// GET pokemon by name (english, japanese, chinese, french)
app.get('/pokemon/name/:name', async (req, res) => {
  const nome = req.params.name;
  try {
    const poke = await pokemon.findOne({
      $or: [
        { "name.english": { $regex: `^${nome}$`, $options: 'i' } },
        { "name.japanese": { $regex: `^${nome}$`, $options: 'i' } },
        { "name.chinese": { $regex: `^${nome}$`, $options: 'i' } },
        { "name.french": { $regex: `^${nome}$`, $options: 'i' } }
      ]
    });
    if (poke) {
      res.json(poke);
    } else {
      res.status(404).json({ error: 'Pokemon not found' });
    }
  } catch (error) {
    res.status(500).json({ error: 'Internal Server Error' });
  }
});

// GET pokemons by type
app.get('/pokemons/type/:type', async (req, res) => {
  const tipo = req.params.type;
  try {
    const pokemons = await pokemon.find({ type: tipo });
    res.json(pokemons);
  } catch (error) {
    res.status(500).json({ error: 'Internal Server Error' });
  }
});

// GET pokemons by base HP
app.get('/pokemons/hp/:min', async (req, res) => {
  const minHp = Number(req.params.min);
  try {
    const pokemons = await pokemon.find({ "base.HP": { $gte: minHp } });
    res.json(pokemons);
  } catch (error) {
    res.status(500).json({ error: 'Internal Server Error' });
  }
});

export default app;

console.log('Server is set up. Ready to start listening on a port.');

app.listen(3000, () => {
  console.log('Server is running on http://localhost:3000');
});