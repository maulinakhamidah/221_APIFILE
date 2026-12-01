const db = require("../models");

const Komik = db.Komik;
const Penulis = db.Penulis;
const Genre = db.Genre;

/**
 * Mengubah input genre_ids (baik array JSON [1, 2] maupun string "[1, 2]" / "1,2" / "1" dari form-data)
 * menjadi array angka [1, 2] yang valid untuk PostgreSQL.
 */
function parseGenreIds(raw) {
  if (raw === undefined || raw === null || raw === "") return [];
  let arr = raw;
  if (typeof raw === "string") {
    const trimmed = raw.trim();
    if (trimmed.startsWith("[")) {
      try {
        arr = JSON.parse(trimmed);
      } catch {
        arr = trimmed.replace(/[\[\]]/g, "").split(",");
      }
    } else {
      arr = trimmed.split(",");
    }
  } else if (!Array.isArray(raw)) {
    arr = [raw];
  }
  return arr
    .map((item) => parseInt(String(item).trim(), 10))
    .filter((num) => !Number.isNaN(num));
}

const komikInclude = [
  {
    model: Penulis,
    as: "penulis",
    attributes: ["id", "nama", "email"]
  },
  {
    model: Genre,
    as: "genre",
    through: {
      attributes: []
    }
  }
];

async function getAll(req, res) {
  try {
    const komik = await Komik.findAll({
      include: komikInclude
    });

    return res.status(200).json(komik);
  } catch (error) {
    return res.status(500).json({
      message: error.message
    });
  }
}

module.exports = {
  getAll
};
