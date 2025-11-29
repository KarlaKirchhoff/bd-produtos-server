import express, { Request, Response } from 'express';
import sqlite3 from 'sqlite3';

const app = express();
app.use(express.json());

// Tipo para produto
interface Produto {
  id?: number;
  nome: string;
  preco: number;
  quantidade: number;
}

// Conectar ao banco
const db = new sqlite3.Database('./database.db', (err) => {
  if (err) {
    console.error('Erro ao conectar ao banco', err.message);
  } else {
    console.log('Conectado ao banco SQLite.');
  }
});

// Criar tabela de produtos se não existir
db.run(`CREATE TABLE IF NOT EXISTS produtos (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  nome TEXT NOT NULL,
  preco REAL NOT NULL,
  quantidade INTEGER NOT NULL
)`);

// Rotas

app.get('/', (_req: Request, res: Response) => {
  res.send('Servidor de Controle de Produtos funcionando!');
});

// Listar todos os produtos
app.get('/produtos', (_req: Request, res: Response) => {
  db.all('SELECT * FROM produtos', [], (err, rows: Produto[]) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows);
  });
});

// Buscar produto por ID
app.get('/produtos/:id', (req: Request, res: Response) => {
  const { id } = req.params;
  db.get('SELECT * FROM produtos WHERE id = ?', [id], (err, row: Produto) => {
    if (err) return res.status(500).json({ error: err.message });
    if (!row) return res.status(404).json({ error: 'Produto não encontrado' });
    res.json(row);
  });
});

// Adicionar novo produto
app.post('/produtos', (req: Request, res: Response) => {
  const { nome, preco, quantidade } = req.body as Produto;
  db.run(
    'INSERT INTO produtos (nome, preco, quantidade) VALUES (?, ?, ?)',
    [nome, preco, quantidade],
    function (this: sqlite3.RunResult, err) {
      if (err) return res.status(500).json({ error: err.message });
      res.json({ id: this.lastID, nome, preco, quantidade });
    }
  );
});

// Atualizar produto
app.put('/produtos/:id', (req: Request, res: Response) => {
  const { id } = req.params;
  const { nome, preco, quantidade } = req.body as Produto;

  db.run(
    'UPDATE produtos SET nome = ?, preco = ?, quantidade = ? WHERE id = ?',
    [nome, preco, quantidade, id],
    function (this: sqlite3.RunResult, err) {
      if (err) return res.status(500).json({ error: err.message });
      if (this.changes === 0) return res.status(404).json({ error: 'Produto não encontrado' });
      res.json({ id: Number(id), nome, preco, quantidade });
    }
  );
});

// Deletar produto
app.delete('/produtos/:id', (req: Request, res: Response) => {
  const { id } = req.params;

  db.run('DELETE FROM produtos WHERE id = ?', [id], function (this: sqlite3.RunResult, err) {
    if (err) return res.status(500).json({ error: err.message });
    if (this.changes === 0) return res.status(404).json({ error: 'Produto não encontrado' });
    res.json({ message: 'Produto deletado com sucesso' });
  });
});

// Iniciar servidor
const PORT = 3000;
app.listen(PORT, () => console.log(`Servidor rodando em http://localhost:${PORT}`));
