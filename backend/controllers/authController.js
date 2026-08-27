const User = require("../models/User");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const nodemailer = require("nodemailer");
const emailTemplates = require("../utils/emailTemplates");
const crypto = require("crypto");
const zxcvbn = require("zxcvbn");

// ========== RESERVED USERNAMES LIST (SYSTEM WORDS ONLY) ==========
const RESERVED_WORDS = [
  "root",
  "admin",
  "administrator",
  "sys",
  "system",
  "daemon",
  "bin",
  "sbin",
  "nobody",
  "guest",
  "user",
  "service",
  "services",
  "default",
  "unknown",
  "nfsnobody",
  "apache",
  "httpd",
  "nginx",
  "mysql",
  "postgres",
  "mongodb",
  "redis",
  "rabbitmq",
  "elasticsearch",
  "logstash",
  "kibana",
  "docker",
  "kubernetes",
  "kube",
  "jenkins",
  "gitlab",
  "github",
  "git",
  "svn",
  "cvs",
  "vagrant",
  "ubuntu",
  "debian",
  "centos",
  "fedora",
  "redhat",
  "alpine",
  "arch",
  "manjaro",
  "gentoo",
  "freebsd",
  "openbsd",
  "netbsd",
  "solaris",
  "www",
  "web",
  "http",
  "https",
  "ftp",
  "sftp",
  "ssh",
  "telnet",
  "smtp",
  "pop3",
  "imap",
  "dns",
  "dhcp",
  "ntp",
  "ldap",
  "radius",
  "snmp",
  "rsync",
  "scp",
  "ssl",
  "tls",
  "ws",
  "wss",
  "api",
  "rest",
  "soap",
  "graphql",
  "grpc",
  "websocket",
  "webhook",
  "cgi",
  "fastcgi",
  "wsgi",
  "asgi",
  "security",
  "abuse",
  "postmaster",
  "hostmaster",
  "webmaster",
  "mailer-daemon",
  "mailer",
  "noreply",
  "no-reply",
  "noreply@",
  "donotreply",
  "do-not-reply",
  "spam",
  "malware",
  "virus",
  "hack",
  "hacker",
  "crack",
  "cracker",
  "phish",
  "phishing",
  "ransomware",
  "exploit",
  "vulnerability",
  "cve",
  "bug",
  "bugbounty",
  "penetration",
  "pentest",
  "redteam",
  "blueteam",
  "cybersecurity",
  "infosec",
  "adminpanel",
  "administratorpanel",
  "dashboard",
  "controlpanel",
  "cp",
  "cpanel",
  "whm",
  "webmin",
  "virtualmin",
  "ispconfig",
  "directadmin",
  "plesk",
  "vesta",
  "cyberpanel",
  "sentora",
  "aaPanel",
  "cloudpanel",
  "easyengine",
  "laravel",
  "wordpress",
  "wp",
  "wp-admin",
  "wp-content",
  "wp-includes",
  "joomla",
  "drupal",
  "magento",
  "prestashop",
  "opencart",
  "shopify",
  "woocommerce",
  "umami",
  "ghost",
  "strapi",
  "keystone",
  "directus",
  "payloadcms",
  "sanity",
  "contentful",
  "dev",
  "development",
  "stage",
  "staging",
  "prod",
  "production",
  "test",
  "testing",
  "qa",
  "uat",
  "sandbox",
  "demo",
  "example",
  "sample",
  "tutorial",
  "docs",
  "documentation",
  "guide",
  "manual",
  "reference",
  "readme",
  "changelog",
  "license",
  "contributing",
  "code_of_conduct",
  "security_md",
  "github",
  "gitlab",
  "bitbucket",
  "sourceforge",
  "codeberg",
  "gitea",
  "gogs",
  "azuredevops",
  "jira",
  "confluence",
  "trello",
  "asana",
  "clickup",
  "notion",
  "slack",
  "discord",
  "teams",
  "mattermost",
  "rocketchat",
  "zulip",
  "riot",
  "element",
  "matrix",
  "irc",
  "xmpp",
  "jabber",
  "aws",
  "ec2",
  "s3",
  "rds",
  "lambda",
  "cloudfront",
  "route53",
  "vpc",
  "iam",
  "azure",
  "az",
  "vm",
  "blob",
  "function",
  "appservice",
  "aks",
  "gcp",
  "compute",
  "storage",
  "bigquery",
  "pubsub",
  "firebase",
  "heroku",
  "digitalocean",
  "linode",
  "vultr",
  "ovh",
  "scaleway",
  "alibabacloud",
  "oraclecloud",
  "ibmcloud",
  "tencentcloud",
  "cloudflare",
  "fastly",
  "akamai",
  "incapsula",
  "sucuri",
  "stackpath",
  "null",
  "undefined",
  "true",
  "false",
  "nan",
  "infinity",
  "void",
  "delete",
  "typeof",
  "instanceof",
  "new",
  "class",
  "constructor",
  "prototype",
  "__proto__",
  "toString",
  "valueOf",
  "hasOwnProperty",
  "isPrototypeOf",
  "propertyIsEnumerable",
  "toLocaleString",
  "then",
  "catch",
  "finally",
  "resolve",
  "reject",
  "promise",
  "async",
  "await",
  "function",
  "return",
  "if",
  "else",
  "for",
  "while",
  "do",
  "switch",
  "case",
  "break",
  "continue",
  "try",
  "catch",
  "throw",
  "debugger",
  "eval",
  "arguments",
  "let",
  "const",
  "var",
  "import",
  "export",
  "default",
  "from",
  "as",
  "extends",
  "implements",
  "interface",
  "package",
  "private",
  "protected",
  "public",
  "static",
  "yield",
  "enum",
  "abstract",
  "boolean",
  "byte",
  "char",
  "double",
  "float",
  "int",
  "long",
  "short",
  "super",
  "synchronized",
  "throws",
  "transient",
  "volatile",
  "assert",
  "module",
  "open",
  "requires",
  "exports",
  "opens",
  "uses",
  "provides",
  "with",
  "record",
  "sealed",
  "permits",
  "non-sealed",
  "var",
  "of",
  "in",
  "select",
  "insert",
  "update",
  "delete",
  "create",
  "alter",
  "drop",
  "truncate",
  "merge",
  "replace",
  "upsert",
  "where",
  "from",
  "join",
  "inner",
  "outer",
  "left",
  "right",
  "full",
  "cross",
  "on",
  "using",
  "group",
  "by",
  "having",
  "order",
  "asc",
  "desc",
  "limit",
  "offset",
  "fetch",
  "first",
  "next",
  "rows",
  "only",
  "with",
  "cte",
  "recursive",
  "union",
  "intersect",
  "except",
  "distinct",
  "all",
  "any",
  "some",
  "exists",
  "not",
  "and",
  "or",
  "between",
  "like",
  "ilike",
  "similar",
  "escape",
  "is",
  "unknown",
  "case",
  "when",
  "then",
  "else",
  "end",
  "cast",
  "convert",
  "coalesce",
  "nullif",
  "greatest",
  "least",
  "tcp",
  "udp",
  "ip",
  "icmp",
  "arp",
  "rarp",
  "igmp",
  "ospf",
  "bgp",
  "rip",
  "eigrp",
  "vrrp",
  "hsrp",
  "glbp",
  "stp",
  "rstp",
  "mstp",
  "vlan",
  "trunk",
  "access",
  "native",
  "ethernet",
  "wifi",
  "wlan",
  "bluetooth",
  "zigbee",
  "zwave",
  "lora",
  "sigfox",
  "nbiot",
  "lte",
  "5g",
  "3g",
  "gsm",
  "cdma",
  "edge",
  "hspa",
  "evdo",
  "lte-a",
  "wimax",
  "satellite",
  "gps",
  "gnss",
  "glonass",
  "beidou",
  "galileo",
  "iridium",
  "mail",
  "email",
  "inbox",
  "outbox",
  "sent",
  "draft",
  "trash",
  "junk",
  "archive",
  "important",
  "starred",
  "snoozed",
  "schedule",
  "send",
  "receive",
  "reply",
  "forward",
  "cc",
  "bcc",
  "attachment",
  "signature",
  "vacation",
  "autoreply",
  "outofoffice",
  "ooO",
  "mailbox",
  "maildir",
  "mbox",
  "legal",
  "terms",
  "privacy",
  "policy",
  "cookies",
  "gdpr",
  "ccpa",
  "hipaa",
  "pci",
  "pci-dss",
  "soc2",
  "iso27001",
  "iso27701",
  "fedramp",
  "fisma",
  "sox",
  "glba",
  "ferpa",
  "coppa",
  "eua",
  "eula",
  "tos",
  "acceptableuse",
  "aup",
  "copyright",
  "trademark",
  "patent",
  "lgpl",
  "gpl",
  "mit",
  "bsd",
  "mpl",
  "epl",
  "cc",
  "creativecommons",
  "publicdomain",
  "unlicense",
  "microsoft",
  "windows",
  "office",
  "outlook",
  "onedrive",
  "sharepoint",
  "apple",
  "mac",
  "iphone",
  "ipad",
  "ios",
  "macos",
  "itunes",
  "icloud",
  "siri",
  "google",
  "alphabet",
  "android",
  "chrome",
  "gmail",
  "drive",
  "docs",
  "sheets",
  "slides",
  "calendar",
  "photos",
  "maps",
  "youtube",
  "pixel",
  "nest",
  "waze",
  "facebook",
  "meta",
  "instagram",
  "whatsapp",
  "messenger",
  "threads",
  "twitter",
  "x",
  "tweet",
  "retweet",
  "like",
  "follow",
  "unfollow",
  "block",
  "mute",
  "report",
  "linkedin",
  "snapchat",
  "tiktok",
  "reddit",
  "pinterest",
  "tumblr",
  "flickr",
  "imgur",
  "giphy",
  "tenor",
  "discord",
  "slack",
  "zoom",
  "skype",
  "telegram",
  "signal",
  "line",
  "wechat",
  "qq",
  "viber",
  "kakao",
  "rakuten",
  "amazon",
  "alexa",
  "kindle",
  "firetv",
  "prime",
  "audible",
  "twitch",
  "netflix",
  "hulu",
  "disney",
  "hbomax",
  "peacock",
  "paramount",
  "appleTV",
  "spotify",
  "applemusic",
  "tidal",
  "deezer",
  "pandora",
  "soundcloud",
  "bandcamp",
  "uber",
  "lyft",
  "airbnb",
  "booking",
  "expedia",
  "tripadvisor",
  "yelp",
  "zomato",
  "swiggy",
  "doordash",
  "grubhub",
  "deliveroo",
  "ubereats",
  "postmates",
  "home",
  "about",
  "contact",
  "help",
  "faq",
  "support",
  "feedback",
  "suggestions",
  "blog",
  "news",
  "press",
  "media",
  "careers",
  "jobs",
  "work",
  "staff",
  "hr",
  "payroll",
  "benefits",
  "onboarding",
  "offboarding",
  "training",
  "learning",
  "wiki",
  "knowledge",
  "kb",
  "database",
  "records",
  "archive",
  "history",
  "logs",
  "metrics",
  "analytics",
  "reports",
  "insights",
  "dash",
  "superadmin",
  "owner",
  "ceo",
  "cto",
  "cfo",
  "coo",
  "cio",
  "cso",
  "cpo",
  "cmo",
  "president",
  "vicepresident",
  "director",
  "manager",
  "lead",
  "head",
  "chief",
  "officer",
  "executive",
  "assistant",
  "secretary",
  "treasurer",
  "auditor",
  "moderator",
  "mod",
  "janitor",
  "cleaner",
  "bot",
  "automation",
  "cron",
  "scheduled",
  "task",
  "job",
  "worker",
  "queue",
  "processor",
  "handler",
  "listener",
  "observer",
  "dispatcher",
  "router",
  "proxy",
  "gateway",
  "firewall",
  "loadbalancer",
  "cache",
  "memcached",
  "varnish",
  "squid",
  "traefik",
  "iis",
  "tomcat",
  "jetty",
  "undertow",
  "websphere",
  "weblogic",
  "jboss",
  "wildfly",
  "glassfish",
  "payara",
  "liberty",
  "openliberty",
  "quarkus",
  "micronaut",
  "spring",
  "boot",
  "batch",
  "integration",
  "session",
  "oauth",
  "openid",
  "saml",
  "jwt",
  "cors",
  "csrf",
  "xss",
  "sql",
  "nosql",
  "newrelic",
  "datadog",
  "splunk",
  "elastic",
  "prometheus",
  "grafana",
  "alertmanager",
  "thanos",
  "cortex",
  "loki",
  "tempo",
  "mimir",
  "phlare",
  "pyroscope",
];

// Export for routes
module.exports.RESERVED_WORDS = RESERVED_WORDS;

const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

const generateOTP = () =>
  Math.floor(100000 + Math.random() * 900000).toString();

async function hashOTP(otp) {
  return await bcrypt.hash(otp, 10);
}

async function verifyOTP(plainOtp, hashedOtp) {
  if (!hashedOtp) return false;
  return await bcrypt.compare(plainOtp, hashedOtp);
}

async function sendEmail(to, subject, html, replyTo = null, senderDisplayName = null) {
  const fromName = senderDisplayName
    ? `"ZeroLost Support (via ${senderDisplayName})"`
    : '"ZeroLost Support"';
  const mailOptions = {
    from: `${fromName} <${process.env.EMAIL_USER}>`,
    to,
    subject,
    html,
  };
  if (replyTo) mailOptions.replyTo = replyTo;
  transporter.sendMail(mailOptions).catch(err => console.error("Email send failed:", err));
}

// ==================== PASSWORD VALIDATION ====================
function validatePasswordStrength(password, username = null, name = null) {
  if (password.length < 10)
    return "Password must be at least 10 characters long.";
  if (password.length > 32) return "Password must not exceed 32 characters.";

  const hasUpperCase = /[A-Z]/.test(password);
  const hasLowerCase = /[a-z]/.test(password);
  const hasNumber = /[0-9]/.test(password);
  const hasSpecialChar = /[!@#$%^&*()_+\-=[\]{};':"\\|,.<>/?]/.test(password);
  if (!hasUpperCase)
    return "Password must contain at least one uppercase letter.";
  if (!hasLowerCase)
    return "Password must contain at least one lowercase letter.";
  if (!hasNumber) return "Password must contain at least one number.";
  if (!hasSpecialChar)
    return "Password must contain at least one special character.";
  if (/\s/.test(password)) return "Password cannot contain spaces.";

  const lowerPassword = password.toLowerCase();
  if (username && lowerPassword.includes(username.toLowerCase()))
    return "Password cannot contain your username.";

  if (name) {
    const nameWords = name.toLowerCase().split(/\s+/);
    for (const word of nameWords) {
      if (word.length >= 3 && lowerPassword.includes(word)) {
        return `Password cannot contain "${word}" from your full name.`;
      }
    }
  }

  const result = zxcvbn(password);
  if (result.score < 3) {
    const suggestions = result.feedback.suggestions.join(" ");
    return `Password is too weak. ${suggestions}`;
  }
  return null;
}

// ==================== USERNAME VALIDATION ====================
function validateUsernameFormat(username) {
  if (username.length < 5)
    return "Username must be at least 5 characters long.";
  if (username.length > 10) return "Username must not exceed 10 characters.";
  if (!/^[a-z0-9_.]+$/.test(username))
    return "Username can only contain lowercase letters, numbers, underscore (_), and period (.)";

  const firstThree = username.slice(0, 3);
  if (!/^[a-z]{3}$/.test(firstThree))
    return "The first 3 characters of username must be lowercase alphabets (a-z).";

  const letterCount = (username.match(/[a-z]/g) || []).length;
  if (letterCount < 3)
    return "Username must contain at least 3 alphabet letters.";

  const digitCount = (username.match(/[0-9]/g) || []).length;
  if (digitCount < 1) return "Username must contain at least one number (0-9).";
  if (digitCount > 2) return "Username cannot contain more than 2 numbers.";

  const specialCount = (username.match(/[_.]/g) || []).length;
  if (specialCount < 1)
    return "Username must contain at least one special character (_ or .).";

  if (/(__|\.\.|_\.|\._)/.test(username))
    return "Username cannot contain consecutive dots or underscores.";
  if (username.endsWith(".") || username.endsWith("_"))
    return "Username cannot end with '.' or '_'.";

  if (RESERVED_WORDS.some((reserved) => username.includes(reserved)))
    return "This username contains a reserved word. Please choose another.";

  return null;
}

// ==================== PASSWORD HISTORY & UNIQUENESS ====================
async function isPasswordUniqueGlobally(passwordChecksum, userId = null) {
  const query = { passwordChecksum };
  if (userId) query._id = { $ne: userId };
  const existing = await User.findOne(query);
  return !existing;
}

async function isPasswordUniqueInHistory(user, newChecksum) {
  const history = user.passwordHistory || [];
  return !history.includes(newChecksum);
}

async function updatePasswordHistory(user, newChecksum) {
  user.passwordHistory = user.passwordHistory || [];
  user.passwordHistory.push(newChecksum);
  if (user.passwordHistory.length > 3) user.passwordHistory.shift();
  await user.save();
}

// ==================== ACCOUNT LOCKOUT (SEPARATE CONTEXTS) ====================
function isAccountLocked(user, context = "login") {
  const lockField =
    context === "login" ? "loginLockUntil" : "dashboardLockUntil";
  return user[lockField] && user[lockField] > new Date();
}

async function handleLoginFailed(user) {
  user.failedLoginAttempts = (user.failedLoginAttempts || 0) + 1;
  if (user.failedLoginAttempts >= 5) {
    user.loginLockUntil = new Date(Date.now() + 15 * 60 * 1000);
  }
  await user.save();
}

async function handleDashboardFailed(user) {
  user.dashboardFailedAttempts = (user.dashboardFailedAttempts || 0) + 1;
  if (user.dashboardFailedAttempts >= 5) {
    user.dashboardLockUntil = new Date(Date.now() + 15 * 60 * 1000);
  }
  await user.save();
}

async function resetAllAttempts(user) {
  user.failedLoginAttempts = 0;
  user.dashboardFailedAttempts = 0;
  user.loginLockUntil = null;
  user.dashboardLockUntil = null;
  await user.save();
}

async function resetDashboardAttempts(user) {
  user.dashboardFailedAttempts = 0;
  user.dashboardLockUntil = null;
  await user.save();
}

// ==================== OTP LOCKOUT HELPERS ====================
async function handleOtpFailure(user, context) {
  let attemptsField, lockField;
  switch (context) {
    case "forgot":
      attemptsField = "forgotPasswordOtpAttempts";
      lockField = "forgotPasswordOtpLockUntil";
      break;
    case "2fa":
      attemptsField = "twoFactorOtpAttempts";
      lockField = "twoFactorOtpLockUntil";
      break;
    case "passwordChange":
      attemptsField = "passwordChangeOtpAttempts";
      lockField = "passwordChangeOtpLockUntil";
      break;
    case "emailChange":
      attemptsField = "emailChangeOtpAttempts";
      lockField = "emailChangeOtpLockUntil";
      break;
    default:
      return;
  }
  user[attemptsField] = (user[attemptsField] || 0) + 1;
  if (user[attemptsField] >= 5) {
    user[lockField] = new Date(Date.now() + 15 * 60 * 1000);
  }
  await user.save();
}

async function resetOtpAttempts(user, context) {
  switch (context) {
    case "forgot":
      user.forgotPasswordOtpAttempts = 0;
      user.forgotPasswordOtpLockUntil = null;
      break;
    case "2fa":
      user.twoFactorOtpAttempts = 0;
      user.twoFactorOtpLockUntil = null;
      break;
    case "passwordChange":
      user.passwordChangeOtpAttempts = 0;
      user.passwordChangeOtpLockUntil = null;
      break;
    case "emailChange":
      user.emailChangeOtpAttempts = 0;
      user.emailChangeOtpLockUntil = null;
      break;
  }
  await user.save();
}

function isOtpLocked(user, context) {
  let lockField;
  switch (context) {
    case "forgot":
      lockField = "forgotPasswordOtpLockUntil";
      break;
    case "2fa":
      lockField = "twoFactorOtpLockUntil";
      break;
    case "passwordChange":
      lockField = "passwordChangeOtpLockUntil";
      break;
    case "emailChange":
      lockField = "emailChangeOtpLockUntil";
      break;
    default:
      return false;
  }
  return user[lockField] && user[lockField] > new Date();
}

function getOtpLockRemaining(user, context) {
  let lockField;
  switch (context) {
    case "forgot":
      lockField = "forgotPasswordOtpLockUntil";
      break;
    case "2fa":
      lockField = "twoFactorOtpLockUntil";
      break;
    case "passwordChange":
      lockField = "passwordChangeOtpLockUntil";
      break;
    case "emailChange":
      lockField = "emailChangeOtpLockUntil";
      break;
    default:
      return 0;
  }
  if (!user[lockField] || user[lockField] <= new Date()) return 0;
  return Math.ceil((user[lockField] - new Date()) / 60000);
}

// ==================== REGISTRATION CACHE & LOCK ====================
const registrationCache = new Map();
const registrationLockMap = new Map();

function storeRegistrationData(data) {
  const token = crypto.randomBytes(32).toString("hex");
  registrationCache.set(token, data);
  setTimeout(() => registrationCache.delete(token), 10 * 60 * 1000);
  return token;
}

function getRegistrationData(token) {
  return registrationCache.get(token);
}

function deleteRegistrationData(token) {
  registrationCache.delete(token);
}

function getRegistrationLockRemaining(email) {
  const lockUntil = registrationLockMap.get(email);
  if (!lockUntil || lockUntil <= new Date()) {
    registrationLockMap.delete(email);
    return 0;
  }
  return Math.ceil((lockUntil - new Date()) / 60000);
}

function isRegistrationLocked(email) {
  return getRegistrationLockRemaining(email) > 0;
}

function lockRegistration(email) {
  registrationLockMap.set(email, new Date(Date.now() + 15 * 60 * 1000));
}

function unlockRegistration(email) {
  registrationLockMap.delete(email);
}

function computePasswordChecksum(password) {
  return crypto.createHash("sha256").update(password).digest("hex");
}

// ==================== REGISTRATION ====================
const registerUser = async (req, res) => {
  try {
    let { name, username, email, contact, cnic, password } = req.body;
    if (!name || !username || !email || !contact || !cnic || !password) {
      return res
        .status(400)
        .json({ success: false, message: "All fields are compulsory." });
    }

    email = email.trim().toLowerCase();
    username = username.trim().toLowerCase();
    name = name.trim();

    if (isRegistrationLocked(email)) {
      const remaining = getRegistrationLockRemaining(email);
      return res.status(423).json({
        success: false,
        message: `This email is temporarily locked due to too many failed OTP attempts. Please try again after ${remaining} minute(s).`,
      });
    }

    const usernameError = validateUsernameFormat(username);
    if (usernameError)
      return res.status(400).json({ success: false, message: usernameError });

    const nameWords = name.toLowerCase().split(/\s+/);
    if (nameWords.includes(username)) {
      return res.status(400).json({
        success: false,
        message: `Username cannot be exactly "${username}". Please add numbers or symbols (e.g., ${username}8).`,
      });
    }

    const passwordError = validatePasswordStrength(password, username, name);
    if (passwordError)
      return res.status(400).json({ success: false, message: passwordError });

    const existingUsername = await User.findOne({ username });
    if (existingUsername)
      return res
        .status(400)
        .json({ success: false, message: "Username already taken." });

    const existingUserByEmail = await User.findOne({ email });
    if (existingUserByEmail)
      return res.status(400).json({
        success: false,
        message: "User with this Email already exists.",
      });

    const existingUserByCnic = await User.findOne({ cnic });
    if (existingUserByCnic)
      return res.status(400).json({
        success: false,
        message: "User with this CNIC already exists.",
      });

    const existingUserByContact = await User.findOne({ contact });
    if (existingUserByContact)
      return res.status(400).json({
        success: false,
        message: "User with this Phone Number already exists.",
      });

    const checksum = computePasswordChecksum(password);
    const isGloballyUnique = await isPasswordUniqueGlobally(checksum);
    if (!isGloballyUnique) {
      return res.status(400).json({
        success: false,
        message:
          "This password is already in use by another account. Please choose a different password.",
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const otp = generateOTP();
    const otpHash = await hashOTP(otp);
    const otpExpiry = new Date(Date.now() + 5 * 60 * 1000);
    const registrationData = {
      name,
      username,
      email,
      contact,
      cnic,
      password: hashedPassword,
      passwordChecksum: checksum,
      passwordHistory: [checksum],
      otpHash,
      otpExpiry,
      otpAttempts: 0,
    };
    const regToken = storeRegistrationData(registrationData);
    const html = emailTemplates.verifyEmailTemplate(name, otp);
    await sendEmail(email, "Verify Your ZeroLost Account", html);
    res.status(201).json({
      success: true,
      message:
        "Registration pending. Please verify your email with the OTP sent.",
      email,
      regToken,
    });
  } catch (error) {
    console.error("registerUser error:", error);
    res
      .status(500)
      .json({ success: false, message: "Error during registration." });
  }
};

const verifyRegistrationEmail = async (req, res) => {
  try {
    const { regToken, otp } = req.body;
    if (!regToken || !otp)
      return res.status(400).json({
        success: false,
        message: "Registration token and OTP required.",
      });
    const registrationData = getRegistrationData(regToken);
    if (!registrationData)
      return res.status(404).json({
        success: false,
        message:
          "Registration session expired or not found. Please register again.",
      });

    const email = registrationData.email;
    if (isRegistrationLocked(email)) {
      const remaining = getRegistrationLockRemaining(email);
      return res.status(423).json({
        success: false,
        message: `This email is temporarily locked due to too many failed OTP attempts. Please try again after ${remaining} minute(s).`,
      });
    }

    registrationData.otpAttempts = (registrationData.otpAttempts || 0) + 1;
    registrationCache.set(regToken, registrationData);

    const isValid = await verifyOTP(otp, registrationData.otpHash);
    if (!isValid || registrationData.otpExpiry < new Date()) {
      if (registrationData.otpAttempts >= 5) {
        lockRegistration(email);
        deleteRegistrationData(regToken);
        return res.status(423).json({
          success: false,
          message:
            "Too many failed OTP attempts. This email is locked for 15 minutes. Please register again later.",
        });
      }
      const attemptsLeft = 5 - registrationData.otpAttempts;
      return res.status(400).json({
        success: false,
        message: `Invalid or expired OTP. ${attemptsLeft} attempt(s) remaining before lockout.`,
      });
    }

    unlockRegistration(email);
    await User.create({
      name: registrationData.name,
      username: registrationData.username,
      email: registrationData.email,
      contact: registrationData.contact,
      cnic: registrationData.cnic,
      password: registrationData.password,
      passwordChecksum: registrationData.passwordChecksum,
      passwordHistory: registrationData.passwordHistory,
      isEmailVerified: true,
    });
    deleteRegistrationData(regToken);
    res.status(200).json({
      success: true,
      message: "Email verified successfully. You can now log in.",
    });
  } catch (error) {
    console.error("verifyRegistrationEmail error:", error);
    res.status(500).json({ success: false, message: "Server error." });
  }
};

const resendVerificationOtp = async (req, res) => {
  try {
    const { regToken } = req.body;
    if (!regToken)
      return res
        .status(400)
        .json({ success: false, message: "Registration token required." });
    const registrationData = getRegistrationData(regToken);
    if (!registrationData)
      return res.status(404).json({
        success: false,
        message: "Registration session expired. Please register again.",
      });

    if (isRegistrationLocked(registrationData.email)) {
      const remaining = getRegistrationLockRemaining(registrationData.email);
      return res.status(423).json({
        success: false,
        message: `This email is temporarily locked. Please try again after ${remaining} minute(s).`,
      });
    }

    const otp = generateOTP();
    const otpHash = await hashOTP(otp);
    registrationData.otpHash = otpHash;
    registrationData.otpExpiry = new Date(Date.now() + 5 * 60 * 1000);
    registrationData.otpAttempts = 0;
    registrationCache.set(regToken, registrationData);
    const html = emailTemplates.emailVerificationReminder(
      registrationData.name,
      otp,
    );
    await sendEmail(
      registrationData.email,
      "Resend: Verify Your Account",
      html,
    );
    res
      .status(200)
      .json({ success: true, message: "Verification OTP resent." });
  } catch (error) {
    console.error("resendVerificationOtp error:", error);
    res.status(500).json({ success: false, message: "Failed to resend OTP." });
  }
};

// ==================== LOGIN (with lockout) ====================
const loginUser = async (req, res) => {
  try {
    let { loginIdentifier, password } = req.body;
    if (!loginIdentifier || !password)
      return res.status(400).json({
        success: false,
        message: "Username/Email/CNIC/Phone and password are required.",
      });

    const cleanIdentifier = loginIdentifier.trim();
    let emailQuery = null;
    if (cleanIdentifier.includes("@")) {
      emailQuery = cleanIdentifier.toLowerCase();
    }
    const user = await User.findOne({
      $or: [
        ...(emailQuery ? [{ email: emailQuery }] : []),
        {
          username: {
            $regex: `^${cleanIdentifier.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`,
            $options: "i",
          },
        },
        { contact: cleanIdentifier },
        { cnic: cleanIdentifier },
      ],
    });
    if (!user)
      return res
        .status(400)
        .json({ success: false, message: "Invalid credentials." });

    if (user.isSuspended) {
      return res.status(403).json({
        success: false,
        message:
          "Your account has been suspended. Please contact the admin at hammad.81007@gmail.com.",
        code: "ACCOUNT_SUSPENDED",
        adminEmail: "hammad.81007@gmail.com",
      });
    }
    if (isAccountLocked(user, "login")) {
      const remaining = Math.ceil((user.loginLockUntil - new Date()) / 60000);
      return res.status(423).json({
        success: false,
        message: `Account is locked. Please try again after ${remaining} minutes.`,
      });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      await handleLoginFailed(user);
      if (isAccountLocked(user, "login")) {
        return res.status(423).json({
          success: false,
          message: "Too many failed attempts. Account locked for 15 minutes.",
        });
      }
      const attemptsLeft = 5 - (user.failedLoginAttempts || 0);
      return res.status(400).json({
        success: false,
        message: `Incorrect password. ${attemptsLeft} attempts remaining before lockout.`,
      });
    }

    await resetAllAttempts(user);

    if (!user.isEmailVerified)
      return res.status(403).json({
        success: false,
        message: "Email not verified. Please contact support.",
      });

    if (!user.passwordChecksum) {
      const checksum = computePasswordChecksum(password);
      user.passwordChecksum = checksum;
      await user.save();
    }

    if (user.twoFactorEnabled) {
      if (isOtpLocked(user, "2fa")) {
        const remaining = getOtpLockRemaining(user, "2fa");
        return res.status(423).json({
          success: false,
          message: `Too many failed OTP attempts. Please try again after ${remaining} minutes.`,
        });
      }

      user.twoFactorOtpAttempts = 0;
      user.twoFactorOtpLockUntil = null;
      const otp = generateOTP();
      const otpHash = await hashOTP(otp);
      const otpExpiry = new Date(Date.now() + 5 * 60 * 1000);
      user.otpHash = otpHash;
      user.otpExpiry = otpExpiry;
      await user.save();
      const html = emailTemplates.twoFactorOtpTemplate(user.name, otp);
      await sendEmail(user.email, "ZeroLost 2FA Login Code", html);
      const tempToken = jwt.sign(
        { id: user._id, twoFactorPending: true },
        process.env.JWT_SECRET || "secretkey",
        { expiresIn: "5m" },
      );
      return res.status(200).json({
        success: true,
        twoFactorRequired: true,
        tempToken,
        message: "2FA code sent to your email. Please verify.",
        user: { email: user.email },
      });
    }
    const token = jwt.sign(
      { id: user._id },
      process.env.JWT_SECRET || "secretkey",
      { expiresIn: "1d" },
    );
    res.status(200).json({
      success: true,
      token,
      user: {
        _id: user._id,
        name: user.name,
        username: user.username,
        email: user.email,
        contact: user.contact,
        cnic: user.cnic,
        twoFactorEnabled: user.twoFactorEnabled,
        role: user.role, // <-- ADD THIS
        isSuspended: user.isSuspended, // <-- ADD THIS
      },
    });
  } catch (error) {
    console.error("loginUser error:", error);
    res.status(500).json({ success: false, message: "Server error." });
  }
};

const verify2fa = async (req, res) => {
  try {
    const { tempToken, otp } = req.body;
    if (!tempToken || !otp)
      return res
        .status(400)
        .json({ success: false, message: "Temporary token and OTP required." });
    let decoded;
    try {
      decoded = jwt.verify(tempToken, process.env.JWT_SECRET || "secretkey");
    } catch (err) {
      return res.status(401).json({
        success: false,
        message: "Invalid or expired temporary token.",
      });
    }
    if (!decoded.twoFactorPending)
      return res
        .status(400)
        .json({ success: false, message: "Invalid token type." });
    const user = await User.findById(decoded.id);
    if (!user)
      return res
        .status(404)
        .json({ success: false, message: "User not found." });

    if (isOtpLocked(user, "2fa")) {
      const remaining = getOtpLockRemaining(user, "2fa");
      return res.status(423).json({
        success: false,
        message: `Too many failed OTP attempts. Account locked for ${remaining} minutes.`,
      });
    }

    const isValid = await verifyOTP(otp, user.otpHash);
    if (!isValid || user.otpExpiry < new Date()) {
      await handleOtpFailure(user, "2fa");
      const attemptsLeft = 5 - (user.twoFactorOtpAttempts || 0);
      return res.status(400).json({
        success: false,
        message: `Invalid or expired OTP. ${attemptsLeft} attempt(s) remaining before lockout.`,
      });
    }

    await resetOtpAttempts(user, "2fa");
    user.otpHash = null;
    user.otpExpiry = null;
    await user.save();
    const token = jwt.sign(
      { id: user._id },
      process.env.JWT_SECRET || "secretkey",
      { expiresIn: "1d" },
    );
    res.status(200).json({
      success: true,
      token,
      user: {
        _id: user._id,
        name: user.name,
        username: user.username,
        email: user.email,
        contact: user.contact,
        cnic: user.cnic,
        twoFactorEnabled: user.twoFactorEnabled,
        role: user.role, // <-- ADD THIS
        isSuspended: user.isSuspended, // <-- ADD THIS
      },
    });
  } catch (error) {
    console.error("verify2fa error:", error);
    res.status(500).json({ success: false, message: "Server error." });
  }
};

// ==================== TOGGLE 2FA (dashboard lockout) ====================
const toggleTwoFactor = async (req, res) => {
  try {
    const { userId, enable, password } = req.body;
    if (!userId || typeof enable !== "boolean" || !password) {
      return res.status(400).json({
        success: false,
        message: "User ID, password, and enable flag required.",
      });
    }

    const user = await User.findById(userId);
    if (!user) {
      return res
        .status(404)
        .json({ success: false, message: "User not found." });
    }

    if (isAccountLocked(user, "dashboard")) {
      const remaining = Math.ceil(
        (user.dashboardLockUntil - new Date()) / 60000,
      );
      return res.status(423).json({
        success: false,
        message: `Account is locked. Try again after ${remaining} minutes.`,
      });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      await handleDashboardFailed(user);
      if (isAccountLocked(user, "dashboard")) {
        return res.status(423).json({
          success: false,
          message: "Too many failed attempts. Account locked for 15 minutes.",
        });
      }
      const attemptsLeft = 5 - (user.dashboardFailedAttempts || 0);
      return res.status(401).json({
        success: false,
        message: `Incorrect password. ${attemptsLeft} attempt(s) remaining before lockout.`,
      });
    }

    await resetDashboardAttempts(user);
    user.twoFactorEnabled = enable;
    await user.save();

    res.status(200).json({
      success: true,
      message: `Two-factor authentication ${enable ? "enabled" : "disabled"}.`,
      twoFactorEnabled: user.twoFactorEnabled,
    });
  } catch (error) {
    console.error("toggleTwoFactor error:", error);
    res.status(500).json({ success: false, message: "Server error." });
  }
};

// ==================== INITIATE EMAIL CHANGE (dashboard lockout + OTP lock) ====================
const initiateEmailChange = async (req, res) => {
  try {
    let { userId, newEmail, password } = req.body;
    if (!userId || !newEmail || !password) {
      return res.status(400).json({
        success: false,
        message: "User ID, new email, and password required.",
      });
    }

    const user = await User.findById(userId);
    if (!user) {
      return res
        .status(404)
        .json({ success: false, message: "User not found." });
    }

    if (isAccountLocked(user, "dashboard")) {
      const remaining = Math.ceil(
        (user.dashboardLockUntil - new Date()) / 60000,
      );
      return res.status(423).json({
        success: false,
        message: `Account is locked. Try again after ${remaining} minutes.`,
      });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      await handleDashboardFailed(user);
      if (isAccountLocked(user, "dashboard")) {
        return res.status(423).json({
          success: false,
          message: "Too many failed attempts. Account locked for 15 minutes.",
        });
      }
      const attemptsLeft = 5 - (user.dashboardFailedAttempts || 0);
      return res.status(401).json({
        success: false,
        message: `Incorrect password. ${attemptsLeft} attempt(s) remaining before lockout.`,
      });
    }

    await resetDashboardAttempts(user);

    newEmail = newEmail.trim().toLowerCase();
    const currentEmailLower = user.email.toLowerCase();
    if (currentEmailLower === newEmail) {
      return res.status(400).json({
        success: false,
        message: "New email is the same as current email.",
      });
    }

    const existing = await User.findOne({ email: newEmail });
    if (existing) {
      return res.status(400).json({
        success: false,
        message: "Email already in use by another account.",
      });
    }

    if (isOtpLocked(user, "emailChange")) {
      const remaining = getOtpLockRemaining(user, "emailChange");
      return res.status(423).json({
        success: false,
        message: `Too many failed OTP attempts. Please try again after ${remaining} minutes.`,
      });
    }

    user.emailChangeOtpAttempts = 0;
    user.emailChangeOtpLockUntil = null;

    const oldOtp = generateOTP();
    const newOtp = generateOTP();
    const oldOtpHash = await hashOTP(oldOtp);
    const newOtpHash = await hashOTP(newOtp);
    const expiry = new Date(Date.now() + 5 * 60 * 1000);

    user.pendingNewEmail = newEmail;
    user.emailChangeOldOTPHash = oldOtpHash;
    user.emailChangeOldExpiry = expiry;
    user.emailChangeNewOTPHash = newOtpHash;
    user.emailChangeNewExpiry = expiry;
    await user.save();

    const oldEmailHtml = emailTemplates.emailChangeOldOtpTemplate(
      user.name,
      user.email,
      newEmail,
      oldOtp,
    );
    await sendEmail(
      user.email,
      "ZeroLost: Confirm Email Change (OLD EMAIL)",
      oldEmailHtml,
    );

    const newEmailHtml = emailTemplates.emailChangeNewOtpTemplate(
      user.name,
      newEmail,
      newOtp,
    );
    await sendEmail(
      newEmail,
      "ZeroLost: Verify Your New Email (NEW EMAIL)",
      newEmailHtml,
    );

    res.status(200).json({
      success: true,
      message: "Verification OTPs sent to both old and new email addresses.",
    });
  } catch (error) {
    console.error("initiateEmailChange error:", error);
    res
      .status(500)
      .json({ success: false, message: "Failed to send email change OTPs." });
  }
};

const confirmEmailChange = async (req, res) => {
  try {
    const { userId, oldOtp, newOtp } = req.body;
    if (!userId || !oldOtp || !newOtp)
      return res
        .status(400)
        .json({ success: false, message: "User ID and both OTPs required." });
    const user = await User.findById(userId);
    if (!user)
      return res
        .status(404)
        .json({ success: false, message: "User not found." });
    if (!user.pendingNewEmail)
      return res
        .status(400)
        .json({ success: false, message: "No pending email change request." });

    if (isOtpLocked(user, "emailChange")) {
      const remaining = getOtpLockRemaining(user, "emailChange");
      return res.status(423).json({
        success: false,
        message: `Too many failed OTP attempts. Account locked for ${remaining} minutes.`,
      });
    }

    const oldValid = await verifyOTP(oldOtp, user.emailChangeOldOTPHash);
    const newValid = await verifyOTP(newOtp, user.emailChangeNewOTPHash);
    if (
      !oldValid ||
      user.emailChangeOldExpiry < new Date() ||
      !newValid ||
      user.emailChangeNewExpiry < new Date()
    ) {
      await handleOtpFailure(user, "emailChange");
      const attemptsLeft = 5 - (user.emailChangeOtpAttempts || 0);
      return res.status(400).json({
        success: false,
        message: `Invalid or expired OTP(s). ${attemptsLeft} attempt(s) remaining before lockout.`,
      });
    }

    await resetOtpAttempts(user, "emailChange");
    user.email = user.pendingNewEmail;
    user.pendingNewEmail = null;
    user.emailChangeOldOTPHash = null;
    user.emailChangeOldExpiry = null;
    user.emailChangeNewOTPHash = null;
    user.emailChangeNewExpiry = null;
    await user.save();
    res
      .status(200)
      .json({ success: true, message: "Email updated successfully." });
  } catch (error) {
    console.error("confirmEmailChange error:", error);
    res
      .status(500)
      .json({ success: false, message: "Failed to update email." });
  }
};

// ==================== PASSWORD RESET (forgot) ====================
const forgotPassword = async (req, res) => {
  try {
    let { email } = req.body;
    email = email.trim().toLowerCase();
    const user = await User.findOne({ email });
    if (!user)
      return res
        .status(404)
        .json({ success: false, message: "User not found." });

    if (isOtpLocked(user, "forgot")) {
      const remaining = getOtpLockRemaining(user, "forgot");
      return res.status(423).json({
        success: false,
        message: `Too many failed OTP attempts. Please try again after ${remaining} minutes.`,
      });
    }

    user.forgotPasswordOtpAttempts = 0;
    user.forgotPasswordOtpLockUntil = null;

    const otp = generateOTP();
    const otpHash = await hashOTP(otp);
    const otpExpiry = new Date(Date.now() + 5 * 60 * 1000);
    user.otpHash = otpHash;
    user.otpExpiry = otpExpiry;
    await user.save();
    const html = emailTemplates.passwordResetOtpTemplate(user.name, otp);
    await sendEmail(user.email, "ZeroLost Password Reset OTP", html);
    res.status(200).json({
      success: true,
      message: "OTP sent to your email.",
      email: user.email,
    });
  } catch (error) {
    console.error("forgotPassword error:", error);
    res.status(500).json({ success: false, message: "Failed to send OTP." });
  }
};

const verifyOtp = async (req, res) => {
  try {
    let { email, otp } = req.body;
    if (!email || !otp)
      return res
        .status(400)
        .json({ success: false, message: "Email and OTP are required." });
    email = email.trim().toLowerCase();
    const user = await User.findOne({ email });
    if (!user)
      return res
        .status(404)
        .json({ success: false, message: "User not found." });

    if (isOtpLocked(user, "forgot")) {
      const remaining = getOtpLockRemaining(user, "forgot");
      return res.status(423).json({
        success: false,
        message: `Too many failed OTP attempts. Account locked for ${remaining} minutes.`,
      });
    }

    const isValid = await verifyOTP(otp, user.otpHash);
    if (!isValid || user.otpExpiry < new Date()) {
      await handleOtpFailure(user, "forgot");
      const attemptsLeft = 5 - (user.forgotPasswordOtpAttempts || 0);
      return res.status(400).json({
        success: false,
        message: `Invalid or expired OTP. ${attemptsLeft} attempt(s) remaining before lockout.`,
      });
    }

    await resetOtpAttempts(user, "forgot");
    res.status(200).json({
      success: true,
      message: "OTP verified. You can now reset your password.",
    });
  } catch (error) {
    console.error("verifyOtp error:", error);
    res.status(500).json({ success: false, message: "Server error." });
  }
};

const resetPassword = async (req, res) => {
  try {
    let { email, otp, password } = req.body;
    if (!email || !otp || !password)
      return res.status(400).json({
        success: false,
        message: "Email, OTP, and new password are required.",
      });

    email = email.trim().toLowerCase();
    const user = await User.findOne({ email });
    if (!user)
      return res
        .status(404)
        .json({ success: false, message: "User not found." });

    const passwordError = validatePasswordStrength(
      password,
      user.username,
      user.name,
    );
    if (passwordError)
      return res.status(400).json({ success: false, message: passwordError });

    const isValid = await verifyOTP(otp, user.otpHash);
    if (!isValid || user.otpExpiry < new Date())
      return res
        .status(400)
        .json({ success: false, message: "Invalid or expired OTP." });

    const isSamePassword = await bcrypt.compare(password, user.password);
    if (isSamePassword)
      return res.status(400).json({
        success: false,
        message: "New password cannot be the same as your current password.",
      });

    const checksum = computePasswordChecksum(password);
    const isGloballyUnique = await isPasswordUniqueGlobally(checksum, user._id);
    if (!isGloballyUnique)
      return res.status(400).json({
        success: false,
        message:
          "This password is already in use by another account. Please choose a different password.",
      });

    const isHistoryUnique = await isPasswordUniqueInHistory(user, checksum);
    if (!isHistoryUnique)
      return res.status(400).json({
        success: false,
        message:
          "You have used this password recently. Please choose a different one.",
      });

    const hashedPassword = await bcrypt.hash(password, 10);
    user.password = hashedPassword;
    user.passwordChecksum = checksum;
    await updatePasswordHistory(user, checksum);
    user.otpHash = null;
    user.otpExpiry = null;
    await user.save();
    res
      .status(200)
      .json({ success: true, message: "Password updated successfully." });
  } catch (error) {
    console.error("resetPassword error:", error);
    res
      .status(500)
      .json({ success: false, message: "Failed to reset password." });
  }
};

// ==================== PASSWORD CHANGE (logged in) ====================
const initiatePasswordChange = async (req, res) => {
  try {
    const { userId } = req.body;
    if (!userId)
      return res
        .status(400)
        .json({ success: false, message: "User ID required." });
    const user = await User.findById(userId);
    if (!user)
      return res
        .status(404)
        .json({ success: false, message: "User not found." });

    if (isOtpLocked(user, "passwordChange")) {
      const remaining = getOtpLockRemaining(user, "passwordChange");
      return res.status(423).json({
        success: false,
        message: `Too many failed OTP attempts. Please try again after ${remaining} minutes.`,
      });
    }

    user.passwordChangeOtpAttempts = 0;
    user.passwordChangeOtpLockUntil = null;

    const otp = generateOTP();
    const otpHash = await hashOTP(otp);
    const otpExpiry = new Date(Date.now() + 5 * 60 * 1000);
    user.passwordChangeOTPHash = otpHash;
    user.passwordChangeExpiry = otpExpiry;
    await user.save();
    const html = emailTemplates.passwordResetOtpTemplate(user.name, otp);
    sendEmail(user.email, "ZeroLost Password Change OTP", html);
    res.status(200).json({
      success: true,
      message: "OTP is being sent to your email.",
      email: (user.email || "").toLowerCase(),
    });
  } catch (error) {
    console.error("initiatePasswordChange error:", error);
    res.status(500).json({ success: false, message: "Failed to send OTP." });
  }
};

const verifyPasswordChangeOtp = async (req, res) => {
  try {
    const { userId, otp } = req.body;
    if (!userId || !otp)
      return res
        .status(400)
        .json({ success: false, message: "User ID and OTP required." });
    const user = await User.findById(userId);
    if (!user)
      return res
        .status(404)
        .json({ success: false, message: "User not found." });

    if (isOtpLocked(user, "passwordChange")) {
      const remaining = getOtpLockRemaining(user, "passwordChange");
      return res.status(423).json({
        success: false,
        message: `Too many failed OTP attempts. Account locked for ${remaining} minutes.`,
      });
    }

    const isValid = await verifyOTP(otp, user.passwordChangeOTPHash);
    if (!isValid || user.passwordChangeExpiry < new Date()) {
      await handleOtpFailure(user, "passwordChange");
      const attemptsLeft = 5 - (user.passwordChangeOtpAttempts || 0);
      return res.status(400).json({
        success: false,
        message: `Invalid or expired OTP. ${attemptsLeft} attempt(s) remaining before lockout.`,
      });
    }

    await resetOtpAttempts(user, "passwordChange");
    res.status(200).json({ success: true, message: "OTP verified." });
  } catch (error) {
    console.error("verifyPasswordChangeOtp error:", error);
    res.status(500).json({ success: false, message: "Server error." });
  }
};

const confirmPasswordChange = async (req, res) => {
  try {
    const { userId, otp, newPassword } = req.body;
    if (!userId || !otp || !newPassword)
      return res.status(400).json({
        success: false,
        message: "User ID, OTP, and new password required.",
      });

    const user = await User.findById(userId);
    if (!user)
      return res
        .status(404)
        .json({ success: false, message: "User not found." });

    const passwordError = validatePasswordStrength(
      newPassword,
      user.username,
      user.name,
    );
    if (passwordError)
      return res.status(400).json({ success: false, message: passwordError });

    const isValid = await verifyOTP(otp, user.passwordChangeOTPHash);
    if (!isValid || user.passwordChangeExpiry < new Date())
      return res
        .status(400)
        .json({ success: false, message: "Invalid or expired OTP." });

    const isSamePassword = await bcrypt.compare(newPassword, user.password);
    if (isSamePassword)
      return res.status(400).json({
        success: false,
        message: "New password cannot be the same as your current password.",
      });

    const checksum = computePasswordChecksum(newPassword);
    const isGloballyUnique = await isPasswordUniqueGlobally(checksum, user._id);
    if (!isGloballyUnique)
      return res.status(400).json({
        success: false,
        message:
          "This password is already in use by another account. Please choose a different password.",
      });

    const isHistoryUnique = await isPasswordUniqueInHistory(user, checksum);
    if (!isHistoryUnique)
      return res.status(400).json({
        success: false,
        message:
          "You have used this password recently. Please choose a different one.",
      });

    const hashedPassword = await bcrypt.hash(newPassword, 10);
    user.password = hashedPassword;
    user.passwordChecksum = checksum;
    await updatePasswordHistory(user, checksum);
    user.passwordChangeOTPHash = null;
    user.passwordChangeExpiry = null;
    await user.save();
    res
      .status(200)
      .json({ success: true, message: "Password changed successfully." });
  } catch (error) {
    console.error("confirmPasswordChange error:", error);
    res
      .status(500)
      .json({ success: false, message: "Failed to change password." });
  }
};

// ==================== DASHBOARD PASSWORD VERIFICATION ====================
const verifyDashboardPassword = async (req, res) => {
  try {
    const { userId, password } = req.body;
    if (!userId || !password) {
      return res
        .status(400)
        .json({ success: false, message: "User ID and password required." });
    }

    const user = await User.findById(userId);
    if (!user) {
      return res
        .status(404)
        .json({ success: false, message: "User not found." });
    }

    if (isAccountLocked(user, "dashboard")) {
      const remaining = Math.ceil(
        (user.dashboardLockUntil - new Date()) / 60000,
      );
      return res.status(423).json({
        success: false,
        message: `Account is locked. Try again after ${remaining} minutes.`,
      });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      await handleDashboardFailed(user);
      if (isAccountLocked(user, "dashboard")) {
        return res.status(423).json({
          success: false,
          message: "Too many failed attempts. Account locked for 15 minutes.",
        });
      }
      const attemptsLeft = 5 - (user.dashboardFailedAttempts || 0);
      return res.status(401).json({
        success: false,
        message: `Incorrect password. ${attemptsLeft} attempt(s) remaining.`,
      });
    }

    await resetDashboardAttempts(user);
    res.status(200).json({ success: true, message: "Password verified." });
  } catch (error) {
    console.error("verifyDashboardPassword error:", error);
    res.status(500).json({ success: false, message: "Server error." });
  }
};

module.exports = {
  loginUser,
  registerUser,
  verifyRegistrationEmail,
  resendVerificationOtp,
  forgotPassword,
  verifyOtp,
  resetPassword,
  toggleTwoFactor,
  verify2fa,
  initiateEmailChange,
  confirmEmailChange,
  initiatePasswordChange,
  verifyPasswordChangeOtp,
  confirmPasswordChange,
  verifyDashboardPassword,
  validateUsernameFormat,
  RESERVED_WORDS,
  sendEmail,
  ADMIN_EMAIL: "hammad.81007@gmail.com",
};
