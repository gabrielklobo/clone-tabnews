import database from "infra/database.js";
import { ValidationError, NotFoundError } from "infra/errors.js";

async function findOneByUsername(username) {
  const userFound = await runSelectQuery(username);

  return userFound;

  async function runSelectQuery(username) {
    const results = await database.query({
      text: "SELECT * FROM users WHERE LOWER(username) = LOWER($1) LIMIT 1;",
      values: [username],
    });

    if (results.rowCount <= 0) {
      throw new NotFoundError({
        message: "O username informado nao foi encontrado no sistema.",
        action: "Verifique se o username esta digitado corretamente.",
      });
    }

    return results.rows[0];
  }
}

async function create(userInputValues) {
  await validateUniqueEmail(userInputValues.email);
  await validateUniqueUsername(userInputValues.username);

  const newUser = await runInsertQuery(userInputValues);
  return newUser;

  async function validateUniqueEmail(email) {
    await validateUniqueVarcharField({ email });
  }

  async function validateUniqueUsername(username) {
    await validateUniqueVarcharField({ username });
  }

  async function validateUniqueVarcharField(fieldObj) {
    const field = Object.keys(fieldObj)[0];
    const fieldValue = fieldObj[field];

    const results = await database.query({
      text: `SELECT ${field} FROM users WHERE LOWER(${field}) = LOWER($1)`,
      values: [fieldValue],
    });

    if (results.rowCount > 0) {
      throw new ValidationError({
        message: `O ${field} informado ja esta sendo utilizado.`,
        action: `Utilize outro ${field} para realizar o cadastro`,
      });
    }
  }

  async function runInsertQuery(userInputValues) {
    const results = await database.query({
      text: "INSERT INTO users (username, email, password) VALUES($1, $2, $3) RETURNING *",
      values: [
        userInputValues.username,
        userInputValues.email,
        userInputValues.password,
      ],
    });

    return results.rows[0];
  }
}

const user = {
  create,
  findOneByUsername,
};

export default user;
