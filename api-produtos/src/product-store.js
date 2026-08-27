import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname } from 'node:path';
import { randomUUID } from 'node:crypto';

export class ProductStore {
  constructor(filePath) {
    this.filePath = filePath;
    this.writeQueue = Promise.resolve();
  }

  async initialize() {
    await mkdir(dirname(this.filePath), { recursive: true });
    try {
      await readFile(this.filePath, 'utf8');
    } catch (error) {
      if (error.code !== 'ENOENT') throw error;
      await writeFile(this.filePath, '[]\n', 'utf8');
    }
  }

  async readAll() {
    await this.writeQueue;
    const contents = await readFile(this.filePath, 'utf8');
    return JSON.parse(contents);
  }

  async saveAll(products) {
    this.writeQueue = this.writeQueue.then(() =>
      writeFile(this.filePath, `${JSON.stringify(products, null, 2)}\n`, 'utf8'),
    );
    await this.writeQueue;
  }

  async list({ search, active } = {}) {
    let products = await this.readAll();
    if (search) {
      const term = search.toLocaleLowerCase('pt-BR');
      products = products.filter((product) =>
        product.name.toLocaleLowerCase('pt-BR').includes(term),
      );
    }
    if (active !== undefined) {
      products = products.filter((product) => product.active === active);
    }
    return products;
  }

  async findById(id) {
    return (await this.readAll()).find((product) => product.id === id) ?? null;
  }

  async create(input) {
    const products = await this.readAll();
    const now = new Date().toISOString();
    const product = {
      id: randomUUID(),
      ...input,
      active: input.active ?? true,
      createdAt: now,
      updatedAt: now,
    };
    products.push(product);
    await this.saveAll(products);
    return product;
  }

  async update(id, changes) {
    const products = await this.readAll();
    const index = products.findIndex((product) => product.id === id);
    if (index === -1) return null;

    products[index] = {
      ...products[index],
      ...changes,
      id,
      createdAt: products[index].createdAt,
      updatedAt: new Date().toISOString(),
    };
    await this.saveAll(products);
    return products[index];
  }

  async remove(id) {
    const products = await this.readAll();
    const index = products.findIndex((product) => product.id === id);
    if (index === -1) return false;
    products.splice(index, 1);
    await this.saveAll(products);
    return true;
  }
}
