CREATE TABLE daily_metrics (
  day TEXT NOT NULL,
  version TEXT NOT NULL,
  reports INTEGER NOT NULL DEFAULT 0,
  localOk INTEGER NOT NULL DEFAULT 0,
  aiOk INTEGER NOT NULL DEFAULT 0,
  localFail INTEGER NOT NULL DEFAULT 0,
  aiFail INTEGER NOT NULL DEFAULT 0,
  probeReady INTEGER NOT NULL DEFAULT 0,
  probeNeedsDownload INTEGER NOT NULL DEFAULT 0,
  probeUnavailable INTEGER NOT NULL DEFAULT 0,
  probeError INTEGER NOT NULL DEFAULT 0,
  downloadStart INTEGER NOT NULL DEFAULT 0,
  downloadOk INTEGER NOT NULL DEFAULT 0,
  downloadFail INTEGER NOT NULL DEFAULT 0,
  verifyStart INTEGER NOT NULL DEFAULT 0,
  verifyOk INTEGER NOT NULL DEFAULT 0,
  verifyFail INTEGER NOT NULL DEFAULT 0,
  auth INTEGER NOT NULL DEFAULT 0,
  quota INTEGER NOT NULL DEFAULT 0,
  model INTEGER NOT NULL DEFAULT 0,
  network INTEGER NOT NULL DEFAULT 0,
  parse INTEGER NOT NULL DEFAULT 0,
  other INTEGER NOT NULL DEFAULT 0,
  recovered INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (day, version)
);

CREATE TABLE feedback (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  day TEXT NOT NULL,
  version TEXT,
  category TEXT NOT NULL CHECK (category IN ('no_result','quality','slow','layout','api','idea','other')),
  message TEXT NOT NULL DEFAULT '',
  diagnostics TEXT,
  status TEXT NOT NULL DEFAULT 'new' CHECK (status IN ('new','reviewing','resolved'))
);
CREATE INDEX feedback_day ON feedback (day DESC, id DESC);
CREATE INDEX feedback_version_day ON feedback (version, day DESC, id DESC);

CREATE TABLE uninstall_reasons (
  day TEXT NOT NULL,
  reason TEXT NOT NULL CHECK (reason IN ('no_result','quality','slow','layout','api','privacy','alternative','unused','other')),
  reports INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (day, reason)
);
