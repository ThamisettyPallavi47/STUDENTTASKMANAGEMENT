const fs = require('fs');
const content = fs.readFileSync('build_output_2.txt', 'utf16le');
console.log(content.substring(0, 2000));
