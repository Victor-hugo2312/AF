import 'dotenv/config';
import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import morgan from 'morgan';

const app = express();

// Middlewares
app.use(express.json());
app.use(morgan('dev'));
app.use(cors({
    origin: 'http://localhost:4200',
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
    credentials: false
}));

// Conexão com o MongoDB
mongoose.connect(process.env.MONGODB_URI, { dbName: 'GestorFinanceiro' })
    .then(() => console.log('Conectado ao MongoDB'))
    .catch(err => console.error('Erro na conexão com MongoDB:', err.message));

// Schema e Model (Entidade Movimentação)
const movimentacaoSchema = new mongoose.Schema({
    descricao: { type: String, required: true, trim: true, minlength: 2 },
    tipo: { type: String, required: true, enum: ['receita', 'despesa'] },
    categoria: { type: String, required: true, trim: true },
    valor: { type: Number, required: true, min: 0.01 },
    data: { type: String, required: true } // Formato YYYY-MM-DD
}, { collection: 'Movimentacoes', timestamps: true });

const Movimentacao = mongoose.model('Movimentacao', movimentacaoSchema, 'Movimentacoes');

// Rota inicial de teste
app.get('/', (req, res) => {
    res.json({ msg: 'API Gestor Financeiro rodando!' });
});

// LISTAR todas as movimentações (GET)
app.get('/movimentacoes', async (req, res) => {
    try {
        const lista = await Movimentacao.find().sort({ data: -1, createdAt: -1 });
        res.json(lista);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// BUSCAR por ID (GET)
app.get('/movimentacoes/:id', async (req, res) => {
    try {
        if (!mongoose.isValidObjectId(req.params.id)) {
            return res.status(400).json({ error: 'ID inválido' });
        }
        const item = await Movimentacao.findById(req.params.id);
        if (!item) return res.status(404).json({ error: 'Movimentação não encontrada' });
        res.json(item);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// CRIAR movimentação (POST)
app.post('/movimentacoes', async (req, res) => {
    try {
        const nova = await Movimentacao.create(req.body);
        res.status(201).json(nova);
    } catch (err) {
        res.status(400).json({ error: err.message });
    }
});

// ATUALIZAR movimentação (PUT)
app.put('/movimentacoes/:id', async (req, res) => {
    try {
        if (!mongoose.isValidObjectId(req.params.id)) {
            return res.status(400).json({ error: 'ID inválido' });
        }
        const atualizada = await Movimentacao.findByIdAndUpdate(
            req.params.id,
            req.body,
            { new: true, runValidators: true }
        );
        if (!atualizada) return res.status(404).json({ error: 'Movimentação não encontrada' });
        res.json(atualizada);
    } catch (err) {
        res.status(400).json({ error: err.message });
    }
});

// ATUALIZAR parcialmente (PATCH)
app.patch('/movimentacoes/:id', async (req, res) => {
    try {
        if (!mongoose.isValidObjectId(req.params.id)) {
            return res.status(400).json({ error: 'ID inválido' });
        }
        const atualizada = await Movimentacao.findByIdAndUpdate(
            req.params.id,
            req.body,
            { new: true, runValidators: true }
        );
        if (!atualizada) return res.status(404).json({ error: 'Movimentação não encontrada' });
        res.json(atualizada);
    } catch (err) {
        res.status(400).json({ error: err.message });
    }
});

// EXCLUIR movimentação (DELETE)
app.delete('/movimentacoes/:id', async (req, res) => {
    try {
        if (!mongoose.isValidObjectId(req.params.id)) {
            return res.status(400).json({ error: 'ID inválido' });
        }
        const removida = await Movimentacao.findByIdAndDelete(req.params.id);
        if (!removida) return res.status(404).json({ error: 'Movimentação não encontrada' });
        res.json({ ok: true });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

const port = process.env.PORT || 3000;
app.listen(port, () => {
    console.log(`Servidor rodando em http://localhost:${port}`);
});