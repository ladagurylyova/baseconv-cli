# baseconv-cli

Base Converter converts signed integers between bases 2 and 36. It groups long output in blocks of four characters by default and reports invalid digits with exit code 2.

node --experimental-strip-types src/baseconv.ts 255 --from 10 --to 16
