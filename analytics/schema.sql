-- Un compteur par jour UTC et catégorie. Aucun événement individuel.
CREATE TABLE IF NOT EXISTS audience (
 day TEXT NOT NULL,
 metric TEXT NOT NULL CHECK(length(metric) BETWEEN 3 AND 24),
 n INTEGER NOT NULL CHECK(n > 0),
 PRIMARY KEY(day,metric)
) WITHOUT ROWID;
