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

async function create(req, res) {
  try {
    const {
      judul,
      sinopsis,
      tahun_terbit,
      penulis_id,
      genre_ids
    } = req.body || {};

    if (!judul || !sinopsis || !tahun_terbit || !penulis_id) {
      return res.status(400).json({
        message: "judul, sinopsis, tahun_terbit, dan penulis_id wajib diisi."
      });
    }

    const penulis = await Penulis.findByPk(penulis_id);
    if (!penulis) {
      return res.status(404).json({
        message: "Penulis tidak ditemukan."
      });
    }

    const gambar = req.file ? req.file.filename : null;

    const komik = await Komik.create({
      judul,
      sinopsis,
      tahun_terbit: parseInt(tahun_terbit, 10),
      gambar,
      penulis_id: parseInt(penulis_id, 10)
    });

    const parsedGenreIds = parseGenreIds(genre_ids);
    if (parsedGenreIds.length > 0) {
      const genres = await Genre.findAll({
        where: {
          id: parsedGenreIds
        }
      });

      await komik.setGenre(genres);
    }

    const result = await Komik.findByPk(komik.id, {
      include: komikInclude
    });

    return res.status(201).json({
      message: "Komik berhasil ditambahkan.",
      data: result
    });
  } catch (error) {
    return res.status(500).json({
      message: error.message
    });
  }
}

async function update(req, res) {
  try {
    const { id } = req.params;

    const {
      judul,
      sinopsis,
      tahun_terbit,
      penulis_id,
      genre_ids
    } = req.body || {};

    const komik = await Komik.findByPk(id);

    if (!komik) {
      return res.status(404).json({
        message: "Komik tidak ditemukan."
      });
    }

    if (penulis_id !== undefined) {
      const penulis = await Penulis.findByPk(penulis_id);
      if (!penulis) {
        return res.status(404).json({
          message: "Penulis tidak ditemukan."
        });
      }
    }

    await komik.update({
      judul: judul ?? komik.judul,
      sinopsis: sinopsis ?? komik.sinopsis,
      tahun_terbit: tahun_terbit !== undefined ? parseInt(tahun_terbit, 10) : komik.tahun_terbit,
      penulis_id: penulis_id !== undefined ? parseInt(penulis_id, 10) : komik.penulis_id,
      gambar: req.file ? req.file.filename : komik.gambar
    });

    if (genre_ids !== undefined) {
      const parsedGenreIds = parseGenreIds(genre_ids);
      const genres = parsedGenreIds.length > 0
        ? await Genre.findAll({ where: { id: parsedGenreIds } })
        : [];

      await komik.setGenre(genres);
    }

    const result = await Komik.findByPk(id, {
      include: komikInclude
    });

    return res.status(200).json({
      message: "Komik berhasil diperbarui.",
      data: result
    });
  } catch (error) {
    return res.status(500).json({
      message: error.message
    });
  }
}

async function remove(req, res) {
  try {
    const { id } = req.params;

    const komik = await Komik.findByPk(id);

    if (!komik) {
      return res.status(404).json({
        message: "Komik tidak ditemukan."
      });
    }

    await komik.destroy();

    return res.status(200).json({
      message: "Komik berhasil dihapus."
    });
  } catch (error) {
    return res.status(500).json({
      message: error.message
    });
  }
}

module.exports = {
  getAll,
  create,
  update,
  remove
};
