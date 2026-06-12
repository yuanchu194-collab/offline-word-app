# Word Data Source

This project uses ECDICT as the preferred public source for CET4 and CET6 wordbook generation.

- Source repository: https://github.com/skywind3000/ECDICT
- Source file: `ecdict.csv`
- License: MIT License, copyright Linwei
- Fields used: `word`, `phonetic`, `definition`, `translation`, `tag`
- Tag filter: `cet4` for `src/data/cet4.json`, `cet6` for `src/data/cet6.json`

The app does not request word data at runtime. The generated JSON files are bundled into the uni-app project and can be used offline.

ECDICT does not consistently include example sentences in the CSV. The conversion script creates simple original example sentences so every word card has the same display fields.
