export const purgeSQL="DELETE FROM audience WHERE day < date('now','-29 days')";
