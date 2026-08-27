const allowedFields = new Set(['name', 'description', 'price', 'stock', 'active']);

export function validateProduct(input, { partial = false } = {}) {
  const errors = [];

  if (!input || typeof input !== 'object' || Array.isArray(input)) {
    return ['O corpo da requisição deve ser um objeto JSON.'];
  }

  const unknownFields = Object.keys(input).filter((field) => !allowedFields.has(field));
  if (unknownFields.length) errors.push(`Campos não permitidos: ${unknownFields.join(', ')}.`);
  if (partial && Object.keys(input).length === 0) errors.push('Informe ao menos um campo.');

  if (!partial || 'name' in input) {
    if (typeof input.name !== 'string' || input.name.trim().length < 2) {
      errors.push('name deve conter ao menos 2 caracteres.');
    } else if (input.name.trim().length > 120) {
      errors.push('name deve conter no máximo 120 caracteres.');
    }
  }

  if ('description' in input && input.description !== null && typeof input.description !== 'string') {
    errors.push('description deve ser um texto ou null.');
  }

  if (!partial || 'price' in input) {
    if (typeof input.price !== 'number' || !Number.isFinite(input.price) || input.price < 0) {
      errors.push('price deve ser um número maior ou igual a zero.');
    }
  }

  if (!partial || 'stock' in input) {
    if (!Number.isInteger(input.stock) || input.stock < 0) {
      errors.push('stock deve ser um número inteiro maior ou igual a zero.');
    }
  }

  if ('active' in input && typeof input.active !== 'boolean') {
    errors.push('active deve ser true ou false.');
  }

  return errors;
}

export function normalizeProduct(input) {
  const product = { ...input };
  if ('name' in product) product.name = product.name.trim();
  if ('description' in product && typeof product.description === 'string') {
    product.description = product.description.trim();
  }
  return product;
}
