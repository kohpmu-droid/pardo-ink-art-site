# אתר Pardo Ink Art: הוראות לסשן של Claude

לדבר עם כוכבית תמיד בעברית פשוטה, בלי מונחים טכניים. מה שנכנס ל-`main` עולה מיד לאתר החי pardoinkart.com.

## אישור מאמרי הוראות טיפול

כוכבית קוראת טיוטות של `article-aftercare-<key>.html` ומאשרת אחת־אחת. הטיוטות בענף `piercing-aftercare` (PR 23).

**כשהיא כותבת "מאשרת <סוג>":**
1. `git fetch origin main piercing-aftercare`, וענף חדש מ-`origin/main`.
2. `PYTHONIOENCODING=utf-8 python3 tools/approve_aftercare.py <key>` (אפשר כמה מפתחות).
3. לוודא ב-`git status` שנוספו רק דפי המאמרים שאישרה. קומיט, PR ל-`main`, מיזוג.
4. לוודא שהדף `article-aftercare-<key>.html` קיים ב-`main`, ולשלוח לה את הקישור באתר ואת המאמר הבא לקריאה.

**כשהיא מבקשת תיקון:** עורכים את `content/aftercare/*.txt` בענף `piercing-aftercare`, מריצים שם `tools/build_aftercare.py`, דוחפים, ושולחים לה קישור לקריאה חוזרת. אם המאמר כבר באתר, מריצים אחר כך את `approve_aftercare.py` על אותו מפתח.

**הסדר לקריאה:** לפי סדר השורות `@@` בקבצים 1-ear, 2-face, 3-body, 4-intimate שבענף.
**קישור לטיוטה:** `https://raw.githack.com/kohpmu-droid/pardo-ink-art-site/piercing-aftercare/article-aftercare-<key>.html`

## גבולות

- אסור להעלות מאמר שכוכבית לא אישרה בשמו. אישור של מאמר אחד לא תקף לאחרים. אם לא ברור מה אישרה, לשאול.
- אסור למזג את PR 23. הוא יעלה גם מאמרים שלא נקראו.
- מאמר תמיסת המלח נשאר עם ההסבר על הכנה ביתית ועם האזהרה שבראשו. זו החלטה שלה.
- לא עורכים ביד קבצי `article-aftercare-*.html`.
- תמונות: רק מהעבודות שלה. לא תמונות מהרשת.
- וואטסאפ באתר: רק 055-284-5920.
