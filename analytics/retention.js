export const purgeSQL="DELETE FROM audience WHERE day < date('now','-29 days')";
// Seul le Worker planifié valide le cycle. Aucune information de visiteur.
export const createCheck="CREATE TABLE IF NOT EXISTS analytics_purge (id INTEGER PRIMARY KEY CHECK(id=1), completed INTEGER NOT NULL)";
export const markCheck="INSERT OR REPLACE INTO analytics_purge VALUES(1,unixepoch())";
export const recentCheck="EXISTS(SELECT 1 FROM analytics_purge WHERE id=1 AND completed BETWEEN unixepoch()-90000 AND unixepoch())";
