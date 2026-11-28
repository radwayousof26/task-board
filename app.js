(function () {
  var AV = { boy: "boy.png", girl: "girl.png" };
  var state = [], cur = 0, openId = null, mode = null, canEdit = false, sb = null;
  var $ = function (id) { return document.getElementById(id); };
  function el(tag, cls, text) { var n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; }
  function uid() { return "x" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6); }
  function subject() { return state[cur]; }
  function findPerson(id) { return subject().people.find(function (p) { return p.id === id; }); }

  async function reload() {
    var r = await Promise.all([
      sb.from("subjects").select("*").order("position"),
      sb.from("people").select("*").order("position"),
      sb.from("tasks").select("*").order("position")]);
    var err = r[0].error || r[1].error || r[2].error;
    if (err) { document.querySelector("main").prepend(el("p", "empty", "تعذر تحميل البيانات: " + err.message)); return; }
    state = r[0].data.map(function (s) {
      return { id: s.id, name: s.name, people: r[1].data.filter(function (p) { return p.subject_id === s.id; }).map(function (p) {
        return { id: p.id, name: p.name, group: p.grp, avatar: p.avatar,
          tasks: r[2].data.filter(function (t) { return t.person_id === p.id; }).map(function (t) { return { id: t.id, text: t.text, urgent: t.urgent }; }) };
      }) };
    });
    if (cur >= state.length) cur = 0;
    render();
  }
  async function run(q) {
    var r = await q;
    if (r.error) alert("تعذر الحفظ: " + r.error.message);
    await reload();
  }

  function renderTabs() {
    var nav = $("tabs"); nav.innerHTML = "";
    state.forEach(function (s, i) {
      var b = el("button", i === cur ? "on" : "", s.name);
      b.onclick = function () { cur = i; render(); };
      nav.appendChild(b);
    });
  }
  function renderPeople() {
    var g = $("people"); g.innerHTML = "";
    if (!state.length) return;
    subject().people.forEach(function (p) {
      var card = el("div", "card");
      var av = el("button", "avatar"); av.title = "عرض المهام";
      var img = el("img"); img.src = AV[p.avatar] || AV.boy; img.alt = p.name;
      av.appendChild(img); av.onclick = function () { openPerson(p.id); };
      card.appendChild(av);
      card.appendChild(el("h3", "", p.name));
      card.appendChild(el("div", "grp", p.group));
      var urg = p.tasks.filter(function (t) { return t.urgent; }).length;
      var bd = el("div", "badges");
      bd.appendChild(el("span", "b", p.tasks.length + " مهام"));
      if (urg) bd.appendChild(el("span", "b u", urg + " طارئة"));
      card.appendChild(bd); g.appendChild(card);
    });
  }
  function render() {
    renderTabs(); renderPeople();
    $("addPersonBtn").hidden = !canEdit || !state.length;
    $("authBtn").textContent = canEdit ? "تسجيل الخروج" : "تسجيل الدخول للتعديل";
    if (mode === "person") renderDialog();
  }

  function openPerson(id) { openId = id; mode = "person"; $("modal").hidden = false; renderDialog(); }
  function closeDialog() { openId = null; mode = null; $("modal").hidden = true; }

  function renderDialog() {
    var p = findPerson(openId);
    if (!p) return closeDialog();
    var body = $("dialogBody"); body.innerHTML = "";
    var head = el("div", "head");
    var img = el("img"); img.src = AV[p.avatar] || AV.boy; img.alt = "";
    head.appendChild(img);
    var info = el("div"); info.appendChild(el("h2", "", p.name)); info.appendChild(el("div", "grp", p.group));
    head.appendChild(info);
    if (canEdit) {
      var acts = el("div", "acts");
      var ed = el("button", "small", "تعديل البيانات");
      ed.onclick = function () {
        var n = prompt("الاسم:", p.name); if (n === null) return;
        var g = prompt("المجموعة (مثل M1 - M3):", p.group); if (g === null) return;
        run(sb.from("people").update({ name: n.trim() || p.name, grp: g.trim() }).eq("id", p.id));
      };
      var dl = el("button", "small del", "حذف الشخص");
      dl.onclick = function () {
        if (!confirm("حذف " + p.name + " وكل مهامه؟")) return;
        closeDialog(); run(sb.from("people").delete().eq("id", p.id));
      };
      acts.appendChild(ed); acts.appendChild(dl); head.appendChild(acts);
    }
    body.appendChild(head);

    var ul = el("ul");
    if (!p.tasks.length) ul.appendChild(el("div", "empty", "لا توجد مهام"));
    p.tasks.forEach(function (t) {
      var li = el("li", t.urgent ? "urgent" : "");
      li.appendChild(el("span", "txt", t.text));
      var tag = el("button", "tag" + (t.urgent ? " u" : ""), t.urgent ? "طارئة" : "يمكن تأجيلها");
      if (canEdit) {
        tag.title = "اضغط لتغيير الأولوية";
        tag.onclick = function () { run(sb.from("tasks").update({ urgent: !t.urgent }).eq("id", t.id)); };
      } else tag.disabled = true;
      li.appendChild(tag);
      if (canEdit) {
        var x = el("button", "small del", "حذف");
        x.onclick = function () { run(sb.from("tasks").delete().eq("id", t.id)); };
        li.appendChild(x);
      }
      ul.appendChild(li);
    });
    body.appendChild(ul);

    if (!canEdit) { body.appendChild(el("p", "empty", "سجّل الدخول لإضافة أو تعديل المهام")); return; }
    body.appendChild(el("h4", "", "إضافة مهمة"));
    var f = el("form");
    var inp = el("input"); inp.type = "text"; inp.placeholder = "نص المهمة"; inp.required = true;
    var sel = el("select");
    [["false", "يمكن تأجيلها"], ["true", "طارئة"]].forEach(function (o) { var op = el("option", "", o[1]); op.value = o[0]; sel.appendChild(op); });
    var go = el("button", "", "إضافة"); go.type = "submit";
    f.appendChild(inp); f.appendChild(sel); f.appendChild(go);
    f.onsubmit = function (e) {
      e.preventDefault();
      var v = inp.value.trim(); if (!v) return;
      run(sb.from("tasks").insert({ id: uid(), person_id: p.id, text: v, urgent: sel.value === "true", position: Date.now() }));
    };
    body.appendChild(f);
  }

  function openLogin() {
    mode = "login"; $("modal").hidden = false;
    var body = $("dialogBody"); body.innerHTML = "";
    body.appendChild(el("h2", "", "تسجيل الدخول"));
    var f = el("form");
    var em = el("input"); em.type = "text"; em.placeholder = "البريد الإلكتروني"; em.required = true; em.dir = "ltr";
    var pw = el("input"); pw.type = "password"; pw.placeholder = "كلمة المرور"; pw.required = true; pw.dir = "ltr";
    var go = el("button", "", "دخول"); go.type = "submit";
    var msg = el("p", "empty", "");
    f.appendChild(em); f.appendChild(pw); f.appendChild(go);
    f.onsubmit = async function (e) {
      e.preventDefault();
      var r = await sb.auth.signInWithPassword({ email: em.value.trim(), password: pw.value });
      if (r.error) msg.textContent = "بيانات الدخول غير صحيحة"; else closeDialog();
    };
    body.appendChild(f); body.appendChild(msg);
  }

  $("closeBtn").onclick = closeDialog;
  $("modal").onclick = function (e) { if (e.target === $("modal")) closeDialog(); };
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") closeDialog(); });
  $("authBtn").onclick = function () { canEdit ? sb.auth.signOut() : openLogin(); };
  $("addPersonBtn").onclick = function () {
    var n = prompt("اسم الشخص:"); if (!n || !n.trim()) return;
    var g = prompt("المجموعة (مثل M1 - M3):", "") || "";
    var girl = confirm("اضغط موافق إذا كانت الصورة لبنت، وإلغاء إذا كانت لولد.");
    run(sb.from("people").insert({ id: uid(), subject_id: subject().id, name: n.trim(), grp: g.trim(), avatar: girl ? "girl" : "boy", position: Date.now() }));
  };
  $("exportBtn").onclick = function () {
    var a = el("a");
    a.href = URL.createObjectURL(new Blob([JSON.stringify(state, null, 1)], { type: "application/json" }));
    a.download = "tasks-backup.json"; a.click();
  };

  if (!window.supabase || /YOUR-PROJECT/.test(window.SUPABASE_URL || "")) {
    document.querySelector("main").prepend(el("p", "empty", "املأ بيانات Supabase في ملف config.js أولاً (راجع README)."));
    return;
  }
  sb = window.supabase.createClient(window.SUPABASE_URL, window.SUPABASE_ANON_KEY);
  sb.auth.getSession().then(function (r) { canEdit = !!r.data.session; reload(); });
  sb.auth.onAuthStateChange(function (_e, s) { canEdit = !!s; render(); });
  sb.channel("board").on("postgres_changes", { event: "*", schema: "public" }, reload).subscribe();
})();
