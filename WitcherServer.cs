using System;
using System.Collections.Generic;
using System.IO;
using System.Net;
using System.Net.Sockets;
using System.Runtime.InteropServices;
using System.Security.Cryptography;
using System.Text;
using System.Threading;
using System.Web.Script.Serialization;

namespace WitcherGuildServer
{
    internal static class SqliteNative
    {
        public const int SQLITE_OK = 0;
        public const int SQLITE_ROW = 100;
        public const int SQLITE_DONE = 101;
        public static readonly IntPtr SQLITE_TRANSIENT = new IntPtr(-1);

        [DllImport("winsqlite3.dll", CallingConvention = CallingConvention.Cdecl)]
        public static extern int sqlite3_open(byte[] filename, out IntPtr ppDb);

        [DllImport("winsqlite3.dll", CallingConvention = CallingConvention.Cdecl)]
        public static extern int sqlite3_close(IntPtr db);

        [DllImport("winsqlite3.dll", CallingConvention = CallingConvention.Cdecl)]
        public static extern int sqlite3_exec(IntPtr db, byte[] sql, IntPtr cb, IntPtr arg, out IntPtr errmsg);

        [DllImport("winsqlite3.dll", CallingConvention = CallingConvention.Cdecl)]
        public static extern void sqlite3_free(IntPtr ptr);

        [DllImport("winsqlite3.dll", CallingConvention = CallingConvention.Cdecl)]
        public static extern int sqlite3_prepare_v2(IntPtr db, byte[] zSql, int nByte, out IntPtr ppStmt, IntPtr pzTail);

        [DllImport("winsqlite3.dll", CallingConvention = CallingConvention.Cdecl)]
        public static extern int sqlite3_step(IntPtr stmt);

        [DllImport("winsqlite3.dll", CallingConvention = CallingConvention.Cdecl)]
        public static extern int sqlite3_finalize(IntPtr stmt);

        [DllImport("winsqlite3.dll", CallingConvention = CallingConvention.Cdecl)]
        public static extern int sqlite3_bind_text(IntPtr stmt, int idx, byte[] value, int nBytes, IntPtr destructor);

        [DllImport("winsqlite3.dll", CallingConvention = CallingConvention.Cdecl)]
        public static extern int sqlite3_bind_int64(IntPtr stmt, int idx, long value);

        [DllImport("winsqlite3.dll", CallingConvention = CallingConvention.Cdecl)]
        public static extern IntPtr sqlite3_column_text(IntPtr stmt, int iCol);

        [DllImport("winsqlite3.dll", CallingConvention = CallingConvention.Cdecl)]
        public static extern long sqlite3_column_int64(IntPtr stmt, int iCol);

        [DllImport("winsqlite3.dll", CallingConvention = CallingConvention.Cdecl)]
        public static extern IntPtr sqlite3_errmsg(IntPtr db);

        public static byte[] Utf8Z(string s)
        {
            if (s == null) s = "";
            byte[] bytes = Encoding.UTF8.GetBytes(s);
            byte[] z = new byte[bytes.Length + 1];
            Buffer.BlockCopy(bytes, 0, z, 0, bytes.Length);
            return z;
        }

        public static string ReadUtf8(IntPtr ptr)
        {
            if (ptr == IntPtr.Zero) return "";
            int len = 0;
            while (Marshal.ReadByte(ptr, len) != 0) len++;
            if (len == 0) return "";
            byte[] buf = new byte[len];
            Marshal.Copy(ptr, buf, 0, len);
            return Encoding.UTF8.GetString(buf);
        }
    }

    internal sealed class ContractInfo
    {
        public string Id;
        public string Title;
        public int Reward;
        public int Xp;
    }

    internal sealed class WitcherDb : IDisposable
    {
        private readonly IntPtr _db;
        private readonly object _lock = new object();

        public static readonly Dictionary<string, ContractInfo> Catalog = new Dictionary<string, ContractInfo>
        {
            { "c-leshen", new ContractInfo { Id = "c-leshen", Title = "Лихо лесное", Reward = 380, Xp = 220 } },
            { "c-griffin", new ContractInfo { Id = "c-griffin", Title = "Бестия из Белого Сада", Reward = 240, Xp = 150 } },
            { "c-katakan", new ContractInfo { Id = "c-katakan", Title = "Пьяный кровосос Оксенфурта", Reward = 420, Xp = 260 } },
            { "c-noonwraith", new ContractInfo { Id = "c-noonwraith", Title = "Полуденница у колодца", Reward = 210, Xp = 130 } },
            { "c-ekhidna", new ContractInfo { Id = "c-ekhidna", Title = "Пропавший жених Скеллиге", Reward = 290, Xp = 175 } },
            { "c-hunt-hound", new ContractInfo { Id = "c-hunt-hound", Title = "Разведчик Дикой Охоты", Reward = 520, Xp = 320 } }
        };

        public WitcherDb(string dbPath)
        {
            string dir = Path.GetDirectoryName(dbPath);
            if (!string.IsNullOrEmpty(dir) && !Directory.Exists(dir))
            {
                Directory.CreateDirectory(dir);
            }

            int rc = SqliteNative.sqlite3_open(SqliteNative.Utf8Z(dbPath), out _db);
            if (rc != SqliteNative.SQLITE_OK)
            {
                throw new Exception("Failed to open SQLite DB: " + SqliteNative.ReadUtf8(SqliteNative.sqlite3_errmsg(_db)));
            }

            InitSchema();
            SeedDemoUser();
        }

        public void Dispose()
        {
            lock (_lock)
            {
                if (_db != IntPtr.Zero)
                {
                    SqliteNative.sqlite3_close(_db);
                }
            }
        }

        private void Exec(string sql)
        {
            IntPtr err;
            int rc = SqliteNative.sqlite3_exec(_db, SqliteNative.Utf8Z(sql), IntPtr.Zero, IntPtr.Zero, out err);
            if (rc != SqliteNative.SQLITE_OK)
            {
                string msg = err != IntPtr.Zero ? SqliteNative.ReadUtf8(err) : "Unknown SQLite error";
                if (err != IntPtr.Zero) SqliteNative.sqlite3_free(err);
                throw new Exception("SQLite exec error: " + msg);
            }
        }

        private IntPtr Prepare(string sql)
        {
            IntPtr stmt;
            byte[] bytes = Encoding.UTF8.GetBytes(sql);
            int rc = SqliteNative.sqlite3_prepare_v2(_db, bytes, bytes.Length, out stmt, IntPtr.Zero);
            if (rc != SqliteNative.SQLITE_OK)
            {
                throw new Exception("SQLite prepare error: " + SqliteNative.ReadUtf8(SqliteNative.sqlite3_errmsg(_db)));
            }
            return stmt;
        }

        private static void BindText(IntPtr stmt, int idx, string val)
        {
            byte[] bytes = Encoding.UTF8.GetBytes(val ?? "");
            SqliteNative.sqlite3_bind_text(stmt, idx, bytes, bytes.Length, SqliteNative.SQLITE_TRANSIENT);
        }

        private void InitSchema()
        {
            lock (_lock)
            {
                Exec(@"
                    PRAGMA journal_mode = WAL;
                    PRAGMA foreign_keys = ON;

                    CREATE TABLE IF NOT EXISTS users (
                        id TEXT PRIMARY KEY,
                        username TEXT NOT NULL UNIQUE COLLATE NOCASE,
                        display_name TEXT NOT NULL,
                        email TEXT NOT NULL UNIQUE COLLATE NOCASE,
                        school TEXT NOT NULL DEFAULT 'wolf',
                        salt TEXT NOT NULL,
                        password_hash TEXT NOT NULL,
                        crowns INTEGER NOT NULL DEFAULT 250,
                        xp INTEGER NOT NULL DEFAULT 0,
                        accent TEXT NOT NULL DEFAULT 'gold',
                        updated_at INTEGER NOT NULL
                    );

                    CREATE TABLE IF NOT EXISTS user_active_contracts (
                        user_id TEXT NOT NULL,
                        contract_id TEXT NOT NULL,
                        accepted_at TEXT NOT NULL,
                        PRIMARY KEY (user_id, contract_id),
                        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
                    );

                    CREATE TABLE IF NOT EXISTS user_completed_contracts (
                        id INTEGER PRIMARY KEY AUTOINCREMENT,
                        user_id TEXT NOT NULL,
                        contract_id TEXT NOT NULL,
                        title TEXT NOT NULL,
                        reward INTEGER NOT NULL,
                        xp INTEGER NOT NULL,
                        completed_at TEXT NOT NULL,
                        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
                    );

                    CREATE TABLE IF NOT EXISTS user_bestiary (
                        user_id TEXT NOT NULL,
                        monster_id TEXT NOT NULL,
                        PRIMARY KEY (user_id, monster_id),
                        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
                    );

                    CREATE TABLE IF NOT EXISTS sessions (
                        token TEXT PRIMARY KEY,
                        user_id TEXT NOT NULL,
                        created_at INTEGER NOT NULL,
                        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
                    );
                ");
            }
        }

        public static string HashPassword(string password, string salt)
        {
            using (var sha = SHA256.Create())
            {
                byte[] input = Encoding.UTF8.GetBytes(salt + ":" + password + ":w3_wild_hunt");
                byte[] hash = sha.ComputeHash(input);
                var sb = new StringBuilder(hash.Length * 2);
                foreach (byte b in hash) sb.Append(b.ToString("x2"));
                return sb.ToString();
            }
        }

        public static string RandomHex(int byteLen)
        {
            byte[] buf = new byte[byteLen];
            using (var rng = new RNGCryptoServiceProvider())
            {
                rng.GetBytes(buf);
            }
            var sb = new StringBuilder(byteLen * 2);
            foreach (byte b in buf) sb.Append(b.ToString("x2"));
            return sb.ToString();
        }

        private static long NowMs()
        {
            return DateTimeOffset.UtcNow.ToUnixTimeMilliseconds();
        }

        private void SeedDemoUser()
        {
            lock (_lock)
            {
                IntPtr stmt = Prepare("SELECT COUNT(*) FROM users");
                long count = 0;
                try
                {
                    if (SqliteNative.sqlite3_step(stmt) == SqliteNative.SQLITE_ROW)
                    {
                        count = SqliteNative.sqlite3_column_int64(stmt, 0);
                    }
                }
                finally
                {
                    SqliteNative.sqlite3_finalize(stmt);
                }

                if (count > 0) return;

                string salt = "kaer1272";
                string hash = HashPassword("witcher3", salt);

                IntPtr ins = Prepare(@"
                    INSERT INTO users (id, username, display_name, email, school, salt, password_hash, crowns, xp, accent, updated_at)
                    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                ");
                try
                {
                    BindText(ins, 1, "u-geralt");
                    BindText(ins, 2, "geralt");
                    BindText(ins, 3, "Геральт из Ривии");
                    BindText(ins, 4, "geralt@kaermorhen.net");
                    BindText(ins, 5, "wolf");
                    BindText(ins, 6, salt);
                    BindText(ins, 7, hash);
                    SqliteNative.sqlite3_bind_int64(ins, 8, 1450);
                    SqliteNative.sqlite3_bind_int64(ins, 9, 1150);
                    BindText(ins, 10, "gold");
                    SqliteNative.sqlite3_bind_int64(ins, 11, NowMs());
                    SqliteNative.sqlite3_step(ins);
                }
                finally
                {
                    SqliteNative.sqlite3_finalize(ins);
                }

                AddActiveContractInternal("u-geralt", "c-hunt-hound");
                AddCompletedInternal("u-geralt", "c-griffin", "Бестия из Белого Сада", 240, 150, "1272-05-14");
                ToggleBestiaryInternal("u-geralt", "b-leshen", true);
                ToggleBestiaryInternal("u-geralt", "b-wild-hunt", true);
            }
        }

        public long GetUsersCount()
        {
            lock (_lock)
            {
                IntPtr stmt = Prepare("SELECT COUNT(*) FROM users");
                try
                {
                    if (SqliteNative.sqlite3_step(stmt) == SqliteNative.SQLITE_ROW)
                    {
                        return SqliteNative.sqlite3_column_int64(stmt, 0);
                    }
                    return 0;
                }
                finally
                {
                    SqliteNative.sqlite3_finalize(stmt);
                }
            }
        }

        public Dictionary<string, object> Register(string username, string email, string school, string password, out string error)
        {
            error = null;
            lock (_lock)
            {
                if (ExistsByUsernameOrEmail(username, null))
                {
                    error = "Это имя ведьмака уже занято. Выберите другое.";
                    return null;
                }
                if (ExistsByUsernameOrEmail(null, email))
                {
                    error = "Эта почта уже зарегистрирована в гильдии.";
                    return null;
                }

                string id = "u-" + RandomHex(6);
                string salt = RandomHex(6);
                string hash = HashPassword(password, salt);
                string safeSchool = string.IsNullOrWhiteSpace(school) ? "wolf" : school;

                IntPtr ins = Prepare(@"
                    INSERT INTO users (id, username, display_name, email, school, salt, password_hash, crowns, xp, accent, updated_at)
                    VALUES (?, ?, ?, ?, ?, ?, ?, 250, 0, 'gold', ?)
                ");
                try
                {
                    BindText(ins, 1, id);
                    BindText(ins, 2, username);
                    BindText(ins, 3, username);
                    BindText(ins, 4, email.ToLowerInvariant());
                    BindText(ins, 5, safeSchool);
                    BindText(ins, 6, salt);
                    BindText(ins, 7, hash);
                    SqliteNative.sqlite3_bind_int64(ins, 8, NowMs());
                    if (SqliteNative.sqlite3_step(ins) != SqliteNative.SQLITE_DONE)
                    {
                        error = "Не удалось создать запись в базе данных.";
                        return null;
                    }
                }
                finally
                {
                    SqliteNative.sqlite3_finalize(ins);
                }

                string token = CreateSessionInternal(id);
                return new Dictionary<string, object>
                {
                    { "token", token },
                    { "user", GetUserPayloadInternal(id) },
                    { "syncedAt", NowMs() }
                };
            }
        }

        public Dictionary<string, object> Login(string identifier, string password, out string error)
        {
            error = null;
            lock (_lock)
            {
                string userId = null;
                string salt = null;
                string passwordHash = null;

                IntPtr stmt = Prepare("SELECT id, salt, password_hash FROM users WHERE username = ? OR email = ? LIMIT 1");
                try
                {
                    BindText(stmt, 1, identifier);
                    BindText(stmt, 2, identifier);
                    if (SqliteNative.sqlite3_step(stmt) == SqliteNative.SQLITE_ROW)
                    {
                        userId = SqliteNative.ReadUtf8(SqliteNative.sqlite3_column_text(stmt, 0));
                        salt = SqliteNative.ReadUtf8(SqliteNative.sqlite3_column_text(stmt, 1));
                        passwordHash = SqliteNative.ReadUtf8(SqliteNative.sqlite3_column_text(stmt, 2));
                    }
                }
                finally
                {
                    SqliteNative.sqlite3_finalize(stmt);
                }

                if (userId == null)
                {
                    error = "Ведьмак с таким именем или почтой не найден в базе данных.";
                    return null;
                }

                if (!string.Equals(HashPassword(password, salt), passwordHash, StringComparison.OrdinalIgnoreCase))
                {
                    error = "Неверный пароль. Проверьте раскладку и повторите попытку.";
                    return null;
                }

                string token = CreateSessionInternal(userId);
                return new Dictionary<string, object>
                {
                    { "token", token },
                    { "user", GetUserPayloadInternal(userId) },
                    { "syncedAt", NowMs() }
                };
            }
        }

        public string GetUserIdByToken(string token)
        {
            if (string.IsNullOrEmpty(token)) return null;
            lock (_lock)
            {
                IntPtr stmt = Prepare("SELECT user_id FROM sessions WHERE token = ? LIMIT 1");
                try
                {
                    BindText(stmt, 1, token);
                    if (SqliteNative.sqlite3_step(stmt) == SqliteNative.SQLITE_ROW)
                    {
                        return SqliteNative.ReadUtf8(SqliteNative.sqlite3_column_text(stmt, 0));
                    }
                    return null;
                }
                finally
                {
                    SqliteNative.sqlite3_finalize(stmt);
                }
            }
        }

        public void Logout(string token)
        {
            if (string.IsNullOrEmpty(token)) return;
            lock (_lock)
            {
                IntPtr stmt = Prepare("DELETE FROM sessions WHERE token = ?");
                try
                {
                    BindText(stmt, 1, token);
                    SqliteNative.sqlite3_step(stmt);
                }
                finally
                {
                    SqliteNative.sqlite3_finalize(stmt);
                }
            }
        }

        public Dictionary<string, object> GetUserPayload(string userId)
        {
            lock (_lock)
            {
                return GetUserPayloadInternal(userId);
            }
        }

        public Dictionary<string, object> ApplySyncOperations(string userId, object[] ops)
        {
            lock (_lock)
            {
                if (ops != null)
                {
                    foreach (object rawOp in ops)
                    {
                        var op = rawOp as Dictionary<string, object>;
                        if (op == null) continue;
                        string type = op.ContainsKey("type") ? Convert.ToString(op["type"]) : "";

                        if (type == "accept_contract")
                        {
                            string cid = op.ContainsKey("contractId") ? Convert.ToString(op["contractId"]) : "";
                            if (Catalog.ContainsKey(cid)) AddActiveContractInternal(userId, cid);
                        }
                        else if (type == "complete_contract")
                        {
                            string cid = op.ContainsKey("contractId") ? Convert.ToString(op["contractId"]) : "";
                            CompleteContractInternal(userId, cid);
                        }
                        else if (type == "abandon_contract")
                        {
                            string cid = op.ContainsKey("contractId") ? Convert.ToString(op["contractId"]) : "";
                            RemoveActiveContractInternal(userId, cid);
                        }
                        else if (type == "toggle_bestiary")
                        {
                            string mid = op.ContainsKey("monsterId") ? Convert.ToString(op["monsterId"]) : "";
                            bool? forceState = null;
                            if (op.ContainsKey("saved") && op["saved"] != null)
                            {
                                forceState = Convert.ToBoolean(op["saved"]);
                            }
                            if (!string.IsNullOrEmpty(mid)) ToggleBestiaryInternal(userId, mid, forceState);
                        }
                        else if (type == "set_accent")
                        {
                            string accent = op.ContainsKey("accent") ? Convert.ToString(op["accent"]) : "gold";
                            SetAccentInternal(userId, accent);
                        }
                        else if (type == "update_profile")
                        {
                            string displayName = op.ContainsKey("displayName") ? Convert.ToString(op["displayName"]) : "";
                            string school = op.ContainsKey("school") ? Convert.ToString(op["school"]) : "wolf";
                            string newPassword = op.ContainsKey("newPassword") ? Convert.ToString(op["newPassword"]) : "";
                            UpdateProfileInternal(userId, displayName, school, newPassword);
                        }
                    }
                }

                TouchUserInternal(userId);
                return new Dictionary<string, object>
                {
                    { "user", GetUserPayloadInternal(userId) },
                    { "syncedAt", NowMs() }
                };
            }
        }

        private bool ExistsByUsernameOrEmail(string username, string email)
        {
            if (!string.IsNullOrEmpty(username))
            {
                IntPtr stmt = Prepare("SELECT 1 FROM users WHERE username = ? LIMIT 1");
                try
                {
                    BindText(stmt, 1, username);
                    if (SqliteNative.sqlite3_step(stmt) == SqliteNative.SQLITE_ROW) return true;
                }
                finally
                {
                    SqliteNative.sqlite3_finalize(stmt);
                }
            }
            if (!string.IsNullOrEmpty(email))
            {
                IntPtr stmt = Prepare("SELECT 1 FROM users WHERE email = ? LIMIT 1");
                try
                {
                    BindText(stmt, 1, email);
                    if (SqliteNative.sqlite3_step(stmt) == SqliteNative.SQLITE_ROW) return true;
                }
                finally
                {
                    SqliteNative.sqlite3_finalize(stmt);
                }
            }
            return false;
        }

        private string CreateSessionInternal(string userId)
        {
            string token = RandomHex(24);
            IntPtr stmt = Prepare("INSERT INTO sessions (token, user_id, created_at) VALUES (?, ?, ?)");
            try
            {
                BindText(stmt, 1, token);
                BindText(stmt, 2, userId);
                SqliteNative.sqlite3_bind_int64(stmt, 3, NowMs());
                SqliteNative.sqlite3_step(stmt);
            }
            finally
            {
                SqliteNative.sqlite3_finalize(stmt);
            }
            return token;
        }

        private void TouchUserInternal(string userId)
        {
            IntPtr stmt = Prepare("UPDATE users SET updated_at = ? WHERE id = ?");
            try
            {
                SqliteNative.sqlite3_bind_int64(stmt, 1, NowMs());
                BindText(stmt, 2, userId);
                SqliteNative.sqlite3_step(stmt);
            }
            finally
            {
                SqliteNative.sqlite3_finalize(stmt);
            }
        }

        private void AddActiveContractInternal(string userId, string contractId)
        {
            IntPtr stmt = Prepare("INSERT OR IGNORE INTO user_active_contracts (user_id, contract_id, accepted_at) VALUES (?, ?, ?)");
            try
            {
                BindText(stmt, 1, userId);
                BindText(stmt, 2, contractId);
                BindText(stmt, 3, DateTime.UtcNow.ToString("yyyy-MM-dd"));
                SqliteNative.sqlite3_step(stmt);
            }
            finally
            {
                SqliteNative.sqlite3_finalize(stmt);
            }
        }

        private void RemoveActiveContractInternal(string userId, string contractId)
        {
            IntPtr stmt = Prepare("DELETE FROM user_active_contracts WHERE user_id = ? AND contract_id = ?");
            try
            {
                BindText(stmt, 1, userId);
                BindText(stmt, 2, contractId);
                SqliteNative.sqlite3_step(stmt);
            }
            finally
            {
                SqliteNative.sqlite3_finalize(stmt);
            }
        }

        private void CompleteContractInternal(string userId, string contractId)
        {
            ContractInfo info;
            if (!Catalog.TryGetValue(contractId, out info)) return;

            RemoveActiveContractInternal(userId, contractId);
            AddCompletedInternal(userId, info.Id, info.Title, info.Reward, info.Xp, DateTime.UtcNow.ToString("yyyy-MM-dd"));

            IntPtr stmt = Prepare("UPDATE users SET crowns = crowns + ?, xp = xp + ?, updated_at = ? WHERE id = ?");
            try
            {
                SqliteNative.sqlite3_bind_int64(stmt, 1, info.Reward);
                SqliteNative.sqlite3_bind_int64(stmt, 2, info.Xp);
                SqliteNative.sqlite3_bind_int64(stmt, 3, NowMs());
                BindText(stmt, 4, userId);
                SqliteNative.sqlite3_step(stmt);
            }
            finally
            {
                SqliteNative.sqlite3_finalize(stmt);
            }
        }

        private void AddCompletedInternal(string userId, string contractId, string title, int reward, int xp, string completedAt)
        {
            IntPtr stmt = Prepare("INSERT INTO user_completed_contracts (user_id, contract_id, title, reward, xp, completed_at) VALUES (?, ?, ?, ?, ?, ?)");
            try
            {
                BindText(stmt, 1, userId);
                BindText(stmt, 2, contractId);
                BindText(stmt, 3, title);
                SqliteNative.sqlite3_bind_int64(stmt, 4, reward);
                SqliteNative.sqlite3_bind_int64(stmt, 5, xp);
                BindText(stmt, 6, completedAt);
                SqliteNative.sqlite3_step(stmt);
            }
            finally
            {
                SqliteNative.sqlite3_finalize(stmt);
            }
        }

        private void ToggleBestiaryInternal(string userId, string monsterId, bool? forceState)
        {
            bool exists = false;
            IntPtr check = Prepare("SELECT 1 FROM user_bestiary WHERE user_id = ? AND monster_id = ? LIMIT 1");
            try
            {
                BindText(check, 1, userId);
                BindText(check, 2, monsterId);
                exists = SqliteNative.sqlite3_step(check) == SqliteNative.SQLITE_ROW;
            }
            finally
            {
                SqliteNative.sqlite3_finalize(check);
            }

            bool shouldSave = forceState.HasValue ? forceState.Value : !exists;
            if (shouldSave && !exists)
            {
                IntPtr ins = Prepare("INSERT OR IGNORE INTO user_bestiary (user_id, monster_id) VALUES (?, ?)");
                try
                {
                    BindText(ins, 1, userId);
                    BindText(ins, 2, monsterId);
                    SqliteNative.sqlite3_step(ins);
                }
                finally
                {
                    SqliteNative.sqlite3_finalize(ins);
                }
            }
            else if (!shouldSave && exists)
            {
                IntPtr del = Prepare("DELETE FROM user_bestiary WHERE user_id = ? AND monster_id = ?");
                try
                {
                    BindText(del, 1, userId);
                    BindText(del, 2, monsterId);
                    SqliteNative.sqlite3_step(del);
                }
                finally
                {
                    SqliteNative.sqlite3_finalize(del);
                }
            }
        }

        private void SetAccentInternal(string userId, string accent)
        {
            if (accent != "gold" && accent != "frost" && accent != "igni" && accent != "axii") accent = "gold";
            IntPtr stmt = Prepare("UPDATE users SET accent = ?, updated_at = ? WHERE id = ?");
            try
            {
                BindText(stmt, 1, accent);
                SqliteNative.sqlite3_bind_int64(stmt, 2, NowMs());
                BindText(stmt, 3, userId);
                SqliteNative.sqlite3_step(stmt);
            }
            finally
            {
                SqliteNative.sqlite3_finalize(stmt);
            }
        }

        private void UpdateProfileInternal(string userId, string displayName, string school, string newPassword)
        {
            if (!string.IsNullOrWhiteSpace(displayName) && displayName.Trim().Length >= 3)
            {
                IntPtr stmt = Prepare("UPDATE users SET display_name = ?, school = ?, updated_at = ? WHERE id = ?");
                try
                {
                    BindText(stmt, 1, displayName.Trim());
                    BindText(stmt, 2, string.IsNullOrWhiteSpace(school) ? "wolf" : school);
                    SqliteNative.sqlite3_bind_int64(stmt, 3, NowMs());
                    BindText(stmt, 4, userId);
                    SqliteNative.sqlite3_step(stmt);
                }
                finally
                {
                    SqliteNative.sqlite3_finalize(stmt);
                }
            }

            if (!string.IsNullOrEmpty(newPassword) && newPassword.Length >= 6)
            {
                string salt = RandomHex(6);
                string hash = HashPassword(newPassword, salt);
                IntPtr stmt = Prepare("UPDATE users SET salt = ?, password_hash = ?, updated_at = ? WHERE id = ?");
                try
                {
                    BindText(stmt, 1, salt);
                    BindText(stmt, 2, hash);
                    SqliteNative.sqlite3_bind_int64(stmt, 3, NowMs());
                    BindText(stmt, 4, userId);
                    SqliteNative.sqlite3_step(stmt);
                }
                finally
                {
                    SqliteNative.sqlite3_finalize(stmt);
                }
            }
        }

        private Dictionary<string, object> GetUserPayloadInternal(string userId)
        {
            Dictionary<string, object> user = null;
            IntPtr stmt = Prepare("SELECT id, username, display_name, email, school, crowns, xp, accent, updated_at FROM users WHERE id = ? LIMIT 1");
            try
            {
                BindText(stmt, 1, userId);
                if (SqliteNative.sqlite3_step(stmt) == SqliteNative.SQLITE_ROW)
                {
                    user = new Dictionary<string, object>
                    {
                        { "id", SqliteNative.ReadUtf8(SqliteNative.sqlite3_column_text(stmt, 0)) },
                        { "username", SqliteNative.ReadUtf8(SqliteNative.sqlite3_column_text(stmt, 1)) },
                        { "displayName", SqliteNative.ReadUtf8(SqliteNative.sqlite3_column_text(stmt, 2)) },
                        { "email", SqliteNative.ReadUtf8(SqliteNative.sqlite3_column_text(stmt, 3)) },
                        { "school", SqliteNative.ReadUtf8(SqliteNative.sqlite3_column_text(stmt, 4)) },
                        { "crowns", SqliteNative.sqlite3_column_int64(stmt, 5) },
                        { "xp", SqliteNative.sqlite3_column_int64(stmt, 6) },
                        { "accent", SqliteNative.ReadUtf8(SqliteNative.sqlite3_column_text(stmt, 7)) },
                        { "updatedAt", SqliteNative.sqlite3_column_int64(stmt, 8) }
                    };
                }
            }
            finally
            {
                SqliteNative.sqlite3_finalize(stmt);
            }

            if (user == null) return null;

            var active = new List<string>();
            IntPtr actStmt = Prepare("SELECT contract_id FROM user_active_contracts WHERE user_id = ?");
            try
            {
                BindText(actStmt, 1, userId);
                while (SqliteNative.sqlite3_step(actStmt) == SqliteNative.SQLITE_ROW)
                {
                    active.Add(SqliteNative.ReadUtf8(SqliteNative.sqlite3_column_text(actStmt, 0)));
                }
            }
            finally
            {
                SqliteNative.sqlite3_finalize(actStmt);
            }

            var completed = new List<Dictionary<string, object>>();
            IntPtr compStmt = Prepare("SELECT contract_id, title, reward, xp, completed_at FROM user_completed_contracts WHERE user_id = ? ORDER BY id ASC");
            try
            {
                BindText(compStmt, 1, userId);
                while (SqliteNative.sqlite3_step(compStmt) == SqliteNative.SQLITE_ROW)
                {
                    completed.Add(new Dictionary<string, object>
                    {
                        { "id", SqliteNative.ReadUtf8(SqliteNative.sqlite3_column_text(compStmt, 0)) },
                        { "title", SqliteNative.ReadUtf8(SqliteNative.sqlite3_column_text(compStmt, 1)) },
                        { "reward", SqliteNative.sqlite3_column_int64(compStmt, 2) },
                        { "xp", SqliteNative.sqlite3_column_int64(compStmt, 3) },
                        { "completedAt", SqliteNative.ReadUtf8(SqliteNative.sqlite3_column_text(compStmt, 4)) }
                    });
                }
            }
            finally
            {
                SqliteNative.sqlite3_finalize(compStmt);
            }

            var bestiary = new List<string>();
            IntPtr bestStmt = Prepare("SELECT monster_id FROM user_bestiary WHERE user_id = ?");
            try
            {
                BindText(bestStmt, 1, userId);
                while (SqliteNative.sqlite3_step(bestStmt) == SqliteNative.SQLITE_ROW)
                {
                    bestiary.Add(SqliteNative.ReadUtf8(SqliteNative.sqlite3_column_text(bestStmt, 0)));
                }
            }
            finally
            {
                SqliteNative.sqlite3_finalize(bestStmt);
            }

            user["activeContracts"] = active;
            user["completedContracts"] = completed;
            user["savedBestiary"] = bestiary;
            return user;
        }
    }

    internal static class Program
    {
        private static readonly JavaScriptSerializer Json = new JavaScriptSerializer { MaxJsonLength = 4 * 1024 * 1024 };

        private static void Main(string[] args)
        {
            string baseDir = AppDomain.CurrentDomain.BaseDirectory;
            int port = 8080;
            for (int i = 0; i < args.Length; i++)
            {
                if (args[i] == "--port" && i + 1 < args.Length)
                {
                    int.TryParse(args[i + 1], out port);
                }
            }

            string dbPath = Path.Combine(baseDir, "data", "witcher.db");
            using (var db = new WitcherDb(dbPath))
            {
                var v4 = new TcpListener(IPAddress.Loopback, port);
                v4.Start();

                TcpListener v6 = null;
                try
                {
                    v6 = new TcpListener(IPAddress.IPv6Loopback, port);
                    v6.Start();
                }
                catch
                {
                    v6 = null;
                }

                Console.OutputEncoding = Encoding.UTF8;
                Console.WriteLine("Witcher 3 Guild Server started on http://localhost:" + port + "/");
                Console.WriteLine("SQLite database: " + dbPath);
                Console.WriteLine("Press Ctrl+C to stop.");

                if (v6 != null)
                {
                    ThreadPool.QueueUserWorkItem(_ => AcceptLoop(v6, db, baseDir));
                }
                AcceptLoop(v4, db, baseDir);
            }
        }

        private static void AcceptLoop(TcpListener listener, WitcherDb db, string baseDir)
        {
            while (true)
            {
                try
                {
                    TcpClient client = listener.AcceptTcpClient();
                    ThreadPool.QueueUserWorkItem(_ => HandleClient(client, db, baseDir));
                }
                catch (SocketException)
                {
                    break;
                }
                catch (Exception ex)
                {
                    Console.Error.WriteLine("Accept error: " + ex.Message);
                }
            }
        }

        private sealed class SimpleRequest
        {
            public string Method;
            public string Path;
            public Dictionary<string, string> Headers = new Dictionary<string, string>(StringComparer.OrdinalIgnoreCase);
            public string Body;
        }

        private static SimpleRequest ReadHttpRequest(NetworkStream stream)
        {
            using (var headerBuf = new MemoryStream())
            {
                byte[] one = new byte[1];
                int match = 0;
                while (headerBuf.Length < 65536)
                {
                    int n = stream.Read(one, 0, 1);
                    if (n <= 0) return null;
                    headerBuf.WriteByte(one[0]);
                    if ((match == 0 || match == 2) && one[0] == '\r') match++;
                    else if ((match == 1 || match == 3) && one[0] == '\n') match++;
                    else match = one[0] == '\r' ? 1 : 0;
                    if (match == 4) break;
                }

                string headerText = Encoding.ASCII.GetString(headerBuf.ToArray());
                string[] lines = headerText.Split(new[] { "\r\n" }, StringSplitOptions.RemoveEmptyEntries);
                if (lines.Length == 0) return null;

                string[] parts = lines[0].Split(' ');
                if (parts.Length < 2) return null;

                var req = new SimpleRequest { Method = parts[0].ToUpperInvariant() };
                string rawTarget = parts[1];
                int qIdx = rawTarget.IndexOf('?');
                req.Path = qIdx >= 0 ? rawTarget.Substring(0, qIdx) : rawTarget;
                req.Path = Uri.UnescapeDataString(req.Path);

                for (int i = 1; i < lines.Length; i++)
                {
                    int colon = lines[i].IndexOf(':');
                    if (colon > 0)
                    {
                        string k = lines[i].Substring(0, colon).Trim();
                        string v = lines[i].Substring(colon + 1).Trim();
                        req.Headers[k] = v;
                    }
                }

                int contentLength = 0;
                if (req.Headers.ContainsKey("Content-Length"))
                {
                    int.TryParse(req.Headers["Content-Length"], out contentLength);
                }

                if (contentLength > 0 && contentLength <= 4 * 1024 * 1024)
                {
                    byte[] bodyBytes = new byte[contentLength];
                    int readTotal = 0;
                    while (readTotal < contentLength)
                    {
                        int n = stream.Read(bodyBytes, readTotal, contentLength - readTotal);
                        if (n <= 0) break;
                        readTotal += n;
                    }
                    req.Body = Encoding.UTF8.GetString(bodyBytes, 0, readTotal);
                }
                else
                {
                    req.Body = "";
                }

                return req;
            }
        }

        private static void WriteHttpResponse(NetworkStream stream, int statusCode, string contentType, byte[] body)
        {
            string statusText = "OK";
            if (statusCode == 201) statusText = "Created";
            else if (statusCode == 204) statusText = "No Content";
            else if (statusCode == 400) statusText = "Bad Request";
            else if (statusCode == 401) statusText = "Unauthorized";
            else if (statusCode == 404) statusText = "Not Found";
            else if (statusCode == 409) statusText = "Conflict";
            else if (statusCode == 500) statusText = "Internal Server Error";

            var sb = new StringBuilder();
            sb.AppendFormat("HTTP/1.1 {0} {1}\r\n", statusCode, statusText);
            sb.Append("Access-Control-Allow-Origin: *\r\n");
            sb.Append("Access-Control-Allow-Headers: Content-Type, Authorization\r\n");
            sb.Append("Access-Control-Allow-Methods: GET, POST, PUT, OPTIONS\r\n");
            sb.Append("Connection: close\r\n");
            if (!string.IsNullOrEmpty(contentType))
            {
                sb.AppendFormat("Content-Type: {0}\r\n", contentType);
            }
            sb.AppendFormat("Content-Length: {0}\r\n\r\n", body != null ? body.Length : 0);

            byte[] head = Encoding.ASCII.GetBytes(sb.ToString());
            stream.Write(head, 0, head.Length);
            if (body != null && body.Length > 0)
            {
                stream.Write(body, 0, body.Length);
            }
            stream.Flush();
        }

        private static void HandleClient(TcpClient client, WitcherDb db, string baseDir)
        {
            using (client)
            {
                client.ReceiveTimeout = 10000;
                client.SendTimeout = 10000;
                using (NetworkStream stream = client.GetStream())
                {
                    try
                    {
                        SimpleRequest req = ReadHttpRequest(stream);
                        if (req == null) return;

                        if (req.Method == "OPTIONS")
                        {
                            WriteHttpResponse(stream, 204, null, null);
                            return;
                        }

                        if (req.Path.StartsWith("/api/", StringComparison.OrdinalIgnoreCase))
                        {
                            HandleApi(stream, req, db);
                        }
                        else
                        {
                            ServeStaticFile(stream, baseDir, req.Path);
                        }
                    }
                    catch (Exception ex)
                    {
                        SendJson(stream, 500, new Dictionary<string, object> { { "error", ex.Message } });
                    }
                }
            }
        }

        private static void HandleApi(NetworkStream stream, SimpleRequest req, WitcherDb db)
        {
            string path = req.Path;

            if (path == "/api/health" && req.Method == "GET")
            {
                SendJson(stream, 200, new Dictionary<string, object>
                {
                    { "ok", true },
                    { "engine", "winsqlite3" },
                    { "usersCount", db.GetUsersCount() },
                    { "serverTime", DateTimeOffset.UtcNow.ToUnixTimeMilliseconds() }
                });
                return;
            }

            if (path == "/api/auth/register" && req.Method == "POST")
            {
                var body = ReadJsonBody(req);
                string username = GetStr(body, "username").Trim();
                string email = GetStr(body, "email").Trim().ToLowerInvariant();
                string school = GetStr(body, "school");
                string password = GetStr(body, "password");

                if (username.Length < 3 || username.Length > 24)
                {
                    SendJson(stream, 400, Err("Имя ведьмака должно содержать от 3 до 24 символов."));
                    return;
                }
                if (string.IsNullOrEmpty(email) || !email.Contains("@"))
                {
                    SendJson(stream, 400, Err("Укажите корректный адрес электронной почты."));
                    return;
                }
                if (password.Length < 6)
                {
                    SendJson(stream, 400, Err("Пароль должен быть не короче 6 символов."));
                    return;
                }

                string error;
                var result = db.Register(username, email, school, password, out error);
                if (result == null)
                {
                    SendJson(stream, 409, Err(error));
                    return;
                }
                SendJson(stream, 201, result);
                return;
            }

            if (path == "/api/auth/login" && req.Method == "POST")
            {
                var body = ReadJsonBody(req);
                string identifier = GetStr(body, "identifier").Trim();
                string password = GetStr(body, "password");

                if (string.IsNullOrEmpty(identifier) || string.IsNullOrEmpty(password))
                {
                    SendJson(stream, 400, Err("Введите имя ведьмака (или email) и пароль."));
                    return;
                }

                string error;
                var result = db.Login(identifier, password, out error);
                if (result == null)
                {
                    SendJson(stream, 401, Err(error));
                    return;
                }
                SendJson(stream, 200, result);
                return;
            }

            string token = ExtractBearerToken(req);
            if (path == "/api/auth/logout" && req.Method == "POST")
            {
                db.Logout(token);
                SendJson(stream, 200, new Dictionary<string, object> { { "ok", true } });
                return;
            }

            string userId = db.GetUserIdByToken(token);
            if (string.IsNullOrEmpty(userId))
            {
                SendJson(stream, 401, Err("Сессия истекла или недействительна. Войдите снова."));
                return;
            }

            if (path == "/api/me" && req.Method == "GET")
            {
                var user = db.GetUserPayload(userId);
                if (user == null)
                {
                    SendJson(stream, 404, Err("Пользователь не найден."));
                    return;
                }
                SendJson(stream, 200, new Dictionary<string, object>
                {
                    { "user", user },
                    { "syncedAt", DateTimeOffset.UtcNow.ToUnixTimeMilliseconds() }
                });
                return;
            }

            if (path == "/api/sync" && req.Method == "POST")
            {
                var body = ReadJsonBody(req);
                object[] ops = null;
                if (body != null && body.ContainsKey("operations"))
                {
                    ops = body["operations"] as object[];
                    if (ops == null && body["operations"] is System.Collections.ArrayList)
                    {
                        ops = ((System.Collections.ArrayList)body["operations"]).ToArray();
                    }
                }
                var synced = db.ApplySyncOperations(userId, ops);
                SendJson(stream, 200, synced);
                return;
            }

            SendJson(stream, 404, Err("Маршрут API не найден."));
        }

        private static void ServeStaticFile(NetworkStream stream, string baseDir, string urlPath)
        {
            string rel = urlPath == "/" ? "index.html" : urlPath.TrimStart('/').Replace('/', Path.DirectorySeparatorChar);
            string fullPath = Path.GetFullPath(Path.Combine(baseDir, rel));
            string rootFull = Path.GetFullPath(baseDir);

            if (!fullPath.StartsWith(rootFull, StringComparison.OrdinalIgnoreCase) || !File.Exists(fullPath))
            {
                WriteHttpResponse(stream, 404, "text/plain; charset=utf-8", Encoding.UTF8.GetBytes("404 Not Found"));
                return;
            }

            string ext = Path.GetExtension(fullPath).ToLowerInvariant();
            string mime = "application/octet-stream";
            if (ext == ".html") mime = "text/html; charset=utf-8";
            else if (ext == ".css") mime = "text/css; charset=utf-8";
            else if (ext == ".js") mime = "application/javascript; charset=utf-8";
            else if (ext == ".jpg" || ext == ".jpeg") mime = "image/jpeg";
            else if (ext == ".png") mime = "image/png";
            else if (ext == ".svg") mime = "image/svg+xml";

            byte[] data = File.ReadAllBytes(fullPath);
            WriteHttpResponse(stream, 200, mime, data);
        }

        private static Dictionary<string, object> ReadJsonBody(SimpleRequest req)
        {
            if (string.IsNullOrWhiteSpace(req.Body)) return new Dictionary<string, object>();
            return Json.Deserialize<Dictionary<string, object>>(req.Body);
        }

        private static string GetStr(Dictionary<string, object> dict, string key)
        {
            if (dict == null || !dict.ContainsKey(key) || dict[key] == null) return "";
            return Convert.ToString(dict[key]);
        }

        private static string ExtractBearerToken(SimpleRequest req)
        {
            if (req.Headers.ContainsKey("Authorization"))
            {
                string auth = req.Headers["Authorization"];
                if (!string.IsNullOrEmpty(auth) && auth.StartsWith("Bearer ", StringComparison.OrdinalIgnoreCase))
                {
                    return auth.Substring(7).Trim();
                }
            }
            return null;
        }

        private static Dictionary<string, object> Err(string message)
        {
            return new Dictionary<string, object> { { "error", message } };
        }

        private static void SendJson(NetworkStream stream, int status, object payload)
        {
            string json = Json.Serialize(payload);
            byte[] buf = Encoding.UTF8.GetBytes(json);
            WriteHttpResponse(stream, status, "application/json; charset=utf-8", buf);
        }
    }
}
