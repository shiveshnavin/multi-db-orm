const { Sync } = require('../sync')
const { Metrics } = require('./metrics')
class MultiDbORM {

    db
    dbType
    reqMade
    lastQLatency
    loglevel = 0
    sync
    metrics

    constructor(db) {
        this.db = db
        this.sync = new Sync()
        this.metrics = new Metrics(this.loglevel)
    }

    static rethrowSqlError(error, suffix = '') {
        const prefix = 'SQL ERR: '
        try {
            const message = error?.message
            if (typeof message === 'string') {
                const tagged = message.startsWith(prefix)
                if (!tagged || suffix) {
                    error.message = (tagged ? message : prefix + message) + suffix
                }
            }
        } catch {
            // Keep the driver error if its message is read-only or an accessor throws.
        }
        throw error
    }

    setLogLevel(level) {
        this.loglevel = level;
        this.metrics.setLogLevel(level);
    }

    async connect() {

    }

    setdb(db) {
        this.reqMade = 0
        this.db = db;
    }

    getdb() {
        this.reqMade++
        return this.db;
    }

    async get(modelname, filter) {
        if (this.loglevel > 4)
            console.log("Not implemented")
    }

    async getOne(modelname, filter) {
        if (this.loglevel > 4)
            console.log("Not implemented")
    }

    async create(modelname, object) {
        if (this.loglevel > 4)
            console.log("Not implemented")
    }

    async insert(modelname, object) {
        if (this.loglevel > 4)
            console.log("Not implemented")
    }

    async insertMany(modelname, objects) {
        if (this.loglevel > 4)
            console.log("Not implemented")
    }

    async update(modelname, filter, object) {
        if (this.loglevel > 4)
            console.log("Not implemented")
    }

    async delete(modelname, filter) {
        if (this.loglevel > 4)
            console.log("Not implemented")
    }

}


module.exports = {
    MultiDbORM: MultiDbORM
}
