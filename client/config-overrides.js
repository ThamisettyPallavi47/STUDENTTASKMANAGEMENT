const path = require('path');

module.exports = function override(config, env) {
    // Replace the default entry point (src/index.js) with src/ChatEntry.js
    const newEntry = path.resolve(__dirname, 'src/ChatEntry.js');

    // Helper to replace index.js with newEntry in various config structures
    const replaceEntry = (entry) => {
        if (typeof entry === 'string' && entry.endsWith('index.js')) {
            return newEntry;
        }
        return entry;
    };

    if (Array.isArray(config.entry)) {
        config.entry = config.entry.map(replaceEntry);
    } else if (typeof config.entry === 'object' && config.entry !== null) {
        if (config.entry.main) {
            if (Array.isArray(config.entry.main)) {
                config.entry.main = config.entry.main.map(replaceEntry);
            } else {
                config.entry.main = replaceEntry(config.entry.main);
            }
        } else {
            // Try to migrate object values
            Object.keys(config.entry).forEach(key => {
                const val = config.entry[key];
                if (Array.isArray(val)) {
                    config.entry[key] = val.map(replaceEntry);
                } else {
                    config.entry[key] = replaceEntry(val);
                }
            });
        }
    } else {
        config.entry = replaceEntry(config.entry);
    }

    return config;
};
