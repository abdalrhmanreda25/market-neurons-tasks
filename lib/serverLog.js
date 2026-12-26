/**
 * Server management log: what was done on the VPS, the state it left, and
 * what is next. Lives in the repo like lib/devDocs.js, so each server change
 * gets a reviewed entry. Add new reports to the top of SERVER_REPORTS.
 *
 * This ships in the public JS bundle: no IPs, user names or passwords here.
 * Those stay in the encrypted vault on the Infrastructure page. Commands use
 * <user> and <server-ip> placeholders instead.
 *
 * Text is Arabic (rendered right-to-left); commands stay in English.
 * Each step in `done` may carry a `cmd` string: the commands that were run.
 */

/** Current exposure of the VPS. Update it whenever a report changes it. */
export const SERVER_PORTS = [
  { port: '22', service: 'SSH (بالمفتاح بس)', reach: 'الإنترنت', tone: 'staging' },
  { port: '80 / 443', service: 'Nginx', reach: 'الإنترنت', tone: 'staging' },
  { port: '5432', service: 'Postgres', reach: 'شبكات Docker بس', tone: 'local' },
  { port: '—', service: 'Containers ‏(Market Neurons)', reach: 'السيرفر نفسه بس (127.0.0.1)', tone: 'local' },
]

export const SERVER_REPORTS = [
  {
    id: '2026-11-11-hardening',
    title: 'ملخص تأمين السيرفر',
    date: '2026-11-11',
    author: 'Hesham Hmady Ahmed Hashem',
    explainer: {
      title: 'يعني إيه Fail2ban؟',
      intro: 'Fail2ban برنامج بيحمي السيرفر من محاولات الاختراق المتكررة.',
      points: [
        ['المشكلة', 'أي سيرفر بورت 22 بتاعه مفتوح على الإنترنت بيجيله آلاف المحاولات يوميًا من بوتات بتجرب أسماء مستخدمين وباسوردات.'],
        ['الحل', 'Fail2ban بيقرأ سجلات SSH، ولو IP غلط 5 مرات في خلال 10 دقايق بيحظره ساعة كاملة من خلال الفايرول.'],
        ['عملنا فيه إيه بالظبط؟', 'كان متسطب وشغال بس أعمى (Total failed: 0)، لأنه كان بيدوّر في الـ journal على sshd.service ومحاولات الدخول مش متسجلة هناك. خليناه يقرأ /var/log/auth.log مباشرة، وشغّلناه بوضع aggressive عشان يمسك البوتات اللي بتقفل الاتصال لما تلاقي الدخول بالمفتاح بس. الاختبار مسك 37 محاولة بدل 4.'],
      ],
    },
    done: [
      {
        title: 'مستخدم جديد بصلاحيات sudo',
        points: [
          'أنشأنا مستخدم جديد بحروف صغيرة، لأن Ubuntu بيرفض الحروف الكبيرة (اسمه محفوظ في الـ Vault كـ SSH user).',
          'اديناه صلاحيات sudo.',
        ],
        cmd: `# على السيرفر كـ root
adduser <user>
usermod -aG sudo <user>

# بعد الدخول بالمستخدم الجديد
groups
sudo whoami     # المفروض تطبع root`,
      },
      {
        title: 'الدخول بمفتاح SSH بس',
        points: [
          'استخدمنا مفتاح الـ SSH اللي على الماك.',
          'المشكلة اللي قابلتنا: كان فيه ملفين في /etc/ssh/sshd_config.d/ ‏(50-cloud-init.conf و 60-cloudimg-settings.conf) بيقفلوا الباسورد، وSSH بيقرأهم قبل الملف الرئيسي. فـ ssh-copy-id مكانش شغال. فتحنا الباسورد مؤقتًا، نسخنا المفتاح، وقفلناه تاني.',
          'النتيجة: دخول root ممنوع، الدخول بالباسورد ممنوع، والدخول بالمفتاح بس.',
        ],
        cmd: `# 1. فتح الباسورد مؤقتًا (على السيرفر)
sudo sed -i 's/^PasswordAuthentication no/PasswordAuthentication yes/' /etc/ssh/sshd_config /etc/ssh/sshd_config.d/*.conf
sudo systemctl restart ssh

# 2. نسخ المفتاح (على الماك)
ssh-copy-id -i ~/.ssh/id_ed25519.pub <user>@<server-ip>
ssh <user>@<server-ip>

# 3. في /etc/ssh/sshd_config:
#    PermitRootLogin no
#    PubkeyAuthentication yes
#    KbdInteractiveAuthentication no
sudo nano /etc/ssh/sshd_config

# 4. قفل الباسورد في كل الملفات
sudo sed -i 's/^PasswordAuthentication yes/PasswordAuthentication no/' /etc/ssh/sshd_config /etc/ssh/sshd_config.d/*.conf
sudo sshd -t
sudo systemctl restart ssh
sudo sshd -T | grep -iE "passwordauthentication|permitrootlogin"

# 5. اختبار (على الماك، والجلسة القديمة لسه مفتوحة)
ssh <user>@<server-ip>                                  # لازم يدخل
ssh -o PubkeyAuthentication=no <user>@<server-ip>       # لازم يرفض
ssh root@<server-ip>                                    # لازم يرفض`,
      },
      {
        title: 'الفايرول (UFW)',
        points: [
          'اتأكدنا إن SSH شغال على بورت 22 بس.',
          'شيلنا البورت 2222 لأن مفيش حاجة شغالة عليه.',
          'شيلنا قاعدة 22/tcp لأنها مكررة مع OpenSSH.',
          'اتأكدنا إن الـ Default بيرفض أي اتصال داخل مش مسموح بيه.',
        ],
        cmd: `sudo ss -tlnp | grep sshd
sudo sshd -T | grep -i "^port"

sudo ufw delete allow 2222/tcp
sudo ufw delete allow 22/tcp
sudo ufw status verbose`,
      },
      {
        title: 'Docker',
        points: [
          'اتأكدنا إن كل الـ containers ‏(prod و staging) مربوطة على 127.0.0.1، يعني مش مكشوفة على الإنترنت ومفيش وصول ليها غير عن طريق Nginx.',
          'خلي بالك: Docker بيتخطى UFW، فأي ports من غير 127.0.0.1 في الـ compose بتبقى مفتوحة على الإنترنت حتى لو UFW مش شايفها.',
        ],
        cmd: `sudo docker ps --format "table {{.Names}}\\t{{.Ports}}"

# كل البورتات اللي بتسمع على حاجة غير localhost
sudo ss -tlnp | grep -v "127.0.0" | grep -v "\\[::1\\]"`,
      },
      {
        title: 'تطبيق قديم منسي',
        points: [
          'لقينا تطبيق Next.js قديم شغال بـ PM2 كـ root على بورت 3000. ده كان الـ frontend القديم من قبل النقل على Docker.',
          'اتأكدنا إن الـ upstreams في Nginx بتشاور على 3100 / 8100 / 3200 / 8200 ومحدش بيشاور على 3000، وبعدين وقفناه ومسحناه، وقفلنا pm2-root عشان ميشتغلش تاني بعد الريستارت.',
          'ملفات التطبيق لسه موجودة على السيرفر لو احتجت ترجعله.',
        ],
        cmd: `sudo pm2 list
sudo nginx -T 2>/dev/null | grep -A2 "upstream"

sudo pm2 stop nextjs          # جرّب المواقع الأول
sudo pm2 delete nextjs
sudo pm2 save
sudo systemctl disable --now pm2-root
sudo ss -tlnp | grep 3000     # المفروض ميطبعش حاجة`,
      },
      {
        title: 'Fail2ban',
        points: [
          'خليناه يقرأ /var/log/auth.log بدل الـ journal.',
          'وضع aggressive: بيحظر بعد 5 محاولات غلط في 10 دقايق، لمدة ساعة.',
          'Total failed بيبدأ من 0 لأنه بيتجاهل المحاولات الأقدم من 10 دقايق، وده طبيعي.',
        ],
        cmd: `sudo tee /etc/fail2ban/jail.local > /dev/null <<'EOF'
[sshd]
mode     = aggressive
enabled  = true
backend  = auto
logpath  = /var/log/auth.log
maxretry = 5
findtime = 10m
bantime  = 1h
EOF

sudo systemctl restart fail2ban
sleep 5 && sudo fail2ban-client status sshd

# اختبار الفلتر على السجل الموجود
sudo fail2ban-regex /var/log/auth.log "sshd[mode=aggressive]" | grep "^Lines"`,
      },
      {
        title: 'التحديثات الأمنية التلقائية',
        points: [
          'unattended-upgrades كان متسطب، اتأكدنا إنه مفعّل وجربناه dry-run.',
        ],
        cmd: `sudo apt install -y unattended-upgrades
sudo dpkg-reconfigure -plow unattended-upgrades   # اختار Yes
cat /etc/apt/apt.conf.d/20auto-upgrades           # السطرين لازم ينتهوا بـ "1"
sudo unattended-upgrade --dry-run --debug 2>&1 | tail -5`,
      },
      {
        title: 'تنضيف المساحة',
        points: [
          'الديسك نزل من 16GB لـ 12GB من 96GB.',
          'صور Docker نزلت من 13 لـ 4 (من 5.4GB لـ 2GB). النسخ القديمة لسه موجودة على GHCR بالـ commit لو احتجنا rollback.',
          'مسحنا cache بتاع npm و pnpm و pip في /root، ولوجات PM2، ونسخ /srv الاحتياطية القديمة من أغسطس.',
          'npm ci اتشغل 11 مرة كـ root قبل كده، يعني فيه مشروع لسه فيه package-lock.json جنب pnpm. محتاج نراجعه.',
        ],
        cmd: `df -h /
sudo docker system df

sudo docker image prune -a
sudo rm -rf /root/.npm /root/.local/share/pnpm /root/.cache/pnpm /root/.cache/pip /root/.pm2
sudo rm -rf /srv/market-neurons-backend.pre-autodeploy-20260826013404 /srv/market-neurons-tasks.previous-20260826-040956

df -h /`,
      },
    ],
    next: [
      {
        text: 'نضيف swap ‏2GB عشان أي ضغط على الرام ميوقعش Postgres أو container',
        cmd: `sudo fallocate -l 2G /swapfile
sudo chmod 600 /swapfile
sudo mkswap /swapfile
sudo swapon /swapfile
echo '/swapfile none swap sw 0 0' | sudo tee -a /etc/fstab
free -h`,
      },
      {
        text: 'نشوف أنهي backend صورته 1GB (التانية 386MB) ونعمله redeploy لو هو prod',
        cmd: 'sudo docker ps --format "table {{.Names}}\\t{{.Image}}"',
      },
      {
        text: 'نشيل الباكدجات اللي مش محتاجينها ونشوف لو السيرفر محتاج reboot',
        cmd: `sudo apt autoremove -y
apt list --upgradable
ls /var/run/reboot-required 2>/dev/null && echo "reboot needed"`,
      },
    ],
  },
]
