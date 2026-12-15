import database from "infra/database.js";
import { ValidationError } from "infra/errors.js";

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
      text: `SELECT ${field} FROM users WHERE ${field} ILIKE $1`,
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
};

export default user;
