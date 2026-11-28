const { DatabaseSync } = require('node:sqlite');

// Adapta o SQLite do Node à interface de callbacks do Sequelize 6.
class Statement {
    constructor({ lastInsertRowid, changes }) {
        this.lastID = Number(lastInsertRowid);
        this.changes = Number(changes);
    }
}

class Database {
    constructor(filename, _mode, callback) {
        this.filename = filename;
        try {
            this.connection = new DatabaseSync(filename);
            this.connection.exec('PRAGMA busy_timeout = 5000');
            queueMicrotask(() => callback(null));
        } catch (error) {
            queueMicrotask(() => callback(error));
        }
    }

    serialize(callback) {
        callback();
    }

    execute(method, sql, parameters, callback) {
        let result;
        try {
            const statement = this.connection.prepare(sql);
            const args = Array.isArray(parameters) ? parameters : [parameters];
            result = statement[method](...args);
        } catch (error) {
            if ((error.errcode & 255) === 19) error.code = 'SQLITE_CONSTRAINT';
            if ((error.errcode & 255) === 5) error.code = 'SQLITE_BUSY';
            queueMicrotask(() => callback?.(error));
            return;
        }

        queueMicrotask(() => {
            if (method === 'run') callback?.call(new Statement(result), null);
            else callback?.(null, result);
        });
    }

    run(sql, parameters, callback) {
        this.execute('run', sql, parameters ?? [], callback);
        return this;
    }

    all(sql, parameters, callback) {
        if (typeof parameters === 'function') this.execute('all', sql, [], parameters);
        else this.execute('all', sql, parameters, callback);
        return this;
    }

    close(callback) {
        try {
            this.connection.close();
        } catch (error) {
            callback?.(error);
            return;
        }
        callback?.(null);
    }
}

module.exports = { Database, OPEN_READWRITE: 2, OPEN_CREATE: 4 };
