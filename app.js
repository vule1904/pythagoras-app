const $ = (s) => document.querySelector(s);
const sumDigits = (str) => [...String(str)].filter((c) => /\d/.test(c)).reduce((a, b) => a + Number(b), 0);
const reduce1 = (n) => {
  while (n > 9) n = sumDigits(n);
  return n;
};

// Quy ước giữ 10, 11/2, 22/4 theo khung David A. Phillips
function calcRulingNumber(y, m, d) {
  const total = sumDigits(`${d}${m}${y}`);
  if ([10, 11, 22].includes(total)) return { value: total, display: total === 11 ? "11/2" : total === 22 ? "22/4" : "10" };
  let cur = total;
  while (cur > 9 && ![11, 22].includes(cur)) cur = sumDigits(cur);
  return { value: cur, display: cur === 11 ? "11/2" : cur === 22 ? "22/4" : String(cur) };
}

function calcBirthChart(y, m, d) {
  const digits = [...`${d}${m}${y}`].map(Number).filter((n) => n >= 1 && n <= 9);
  const counts = Object.fromEntries(Array.from({ length: 9 }, (_, i) => [i + 1, 0]));
  digits.forEach((n) => (counts[n] += 1));

  const ARROWS = [
    { id: "1-5-9", name: "Quyết tâm", cells: [1, 5, 9] },
    { id: "3-5-7", name: "Tâm linh", cells: [3, 5, 7] },
    { id: "3-6-9", name: "Trí tuệ", cells: [3, 6, 9] },
    { id: "2-5-8", name: "Cân bằng cảm xúc", cells: [2, 5, 8] },
    { id: "1-4-7", name: "Thực tế", cells: [1, 4, 7] },
    { id: "1-2-3", name: "Kế hoạch", cells: [1, 2, 3] },
    { id: "7-8-9", name: "Hoạt động", cells: [7, 8, 9] },
    { id: "2-4-6", name: "Nhạy bén", cells: [2, 4, 6] }
  ];

  const present = ARROWS.filter((a) => a.cells.every((n) => counts[n] > 0));
  const missing = ARROWS.filter((a) => a.cells.every((n) => counts[n] === 0));
  return { counts, present, missing };
}

function calcCycles(y, m, d, refY, refM, refD) {
  const uDay = reduce1(d);
  const uMonth = reduce1(m);
  const personalYear = reduce1(uDay + uMonth + reduce1(refY));
  const personalMonth = reduce1(personalYear + uMonth);
  const personalDay = reduce1(personalMonth + uDay);
  const years = Array.from({ length: 9 }, (_, i) => {
    const yr = refY - 4 + i;
    return { yr, val: reduce1(uDay + uMonth + reduce1(yr)), now: yr === refY };
  });
  return { personalYear, personalMonth, personalDay, years };
}

// Kho thẻ khắt khe: chỉ có các mục đã khóa căn cứ; thiếu thì trả null để hệ thống im lặng/báo thiếu
const KB = {
  ruling: {
    1: "Ưu tiên tính độc lập, khởi xướng và tự quyết; dễ căng thẳng nếu phải lệ thuộc quá lâu.",
    2: "Nghiêng về phối hợp, lắng nghe và nhịp điệu; cần ranh giới rõ để không kiệt sức vì chiều người khác.",
    4: "Trọng kỷ luật, nền tảng và quy trình; dễ chậm nhịp nếu thiếu mục tiêu cụ thể.",
    5: "Thích ứng nhanh, cần đổi mới; dễ phân tán nếu ôm quá nhiều việc cùng lúc.",
    7: "Thiên về quan sát, kiểm chứng và chiều sâu; cần khoảng lặng riêng để nạp lại năng lượng.",
    8: "Nhạy với tổ chức, nguồn lực và trách nhiệm; cần kiểm soát áp lực quyền lực/tài chính.",
    9: "Nhìn bức tranh lớn và tính phụng sự; dễ ôm đồm nếu không biết chốt điểm dừng.",
    10: "Mang khuếch đại của số 1 và tiềm năng bứt phá; kết quả phụ thuộc vào việc có chọn đúng mũi nhọn hay không.",
    11: "Nhạy cảm cao với tín hiệu/trực giác; cần neo thực tế để không tự tạo áp lực tâm lý.",
    22: "Khả năng dựng khung lớn nếu đi kèm kỷ luật; dễ quá tải nếu thiếu đội ngũ thực thi."
  },
  arrows: {
    "1-5-9": "Có mũi tên Quyết tâm (1-5-9): bám mục tiêu dai dẳng khi đã chọn hướng.",
    "3-6-9": "Có mũi tên Trí tuệ (3-6-9): thiên về tư duy hệ thống và phân tích khái niệm.",
    "1-4-7": "Có mũi tên Thực tế (1-4-7): ưu tiên tính khả thi và thao tác cụ thể."
  },
  missingArrows: {
    "3-5-7": "Trống trục 3-5-7: dữ liệu hiện tại chưa đủ để kết luận thiên hướng tâm linh sâu; nên kiểm chứng bằng trải nghiệm thực tế."
  },
  personalYear: {
    1: "Năm cá nhân 1: pha mở đầu chu kỳ mới; hợp đặt nền và thử nghiệm có kiểm soát.",
    4: "Năm cá nhân 4: pha rà soát, củng cố và siết kỷ luật; không hợp mở rộng nóng.",
    7: "Năm cá nhân 7: pha thu gọn, đánh giá lại và nghỉ phục hồi; hạn chế cam kết dài hạn.",
    9: "Năm cá nhân 9: pha kết thúc chu kỳ cũ và dọn dẹp tồn đọng."
  }
};

function buildStrictClaims(ruling, chart, cycles) {
  const claims = [];
  if (KB.ruling[ruling.value]) {
    claims.push({ ref: `Số chủ đạo ${ruling.display}`, text: KB.ruling[ruling.value] });
  }
  chart.present.forEach((a) => {
    if (KB.arrows[a.id]) claims.push({ ref: `Biểu đồ 3×3 · ${a.id}`, text: KB.arrows[a.id] });
  });
  chart.missing.forEach((a) => {
    if (KB.missingArrows[a.id]) claims.push({ ref: `Mũi tên trống · ${a.id}`, text: KB.missingArrows[a.id] });
  });
  if (KB.personalYear[cycles.personalYear]) {
    claims.push({ ref: `Năm cá nhân ${cycles.personalYear}`, text: KB.personalYear[cycles.personalYear] });
  }
  return claims;
}

function render(profile) {
  const [y, m, d] = profile.dob.split("-").map(Number);
  const [ry, rm, rd] = profile.refDate.split("-").map(Number);
  const ruling = calcRulingNumber(y, m, d);
  const chart = calcBirthChart(y, m, d);
  const cycles = calcCycles(y, m, d, ry, rm, rd);
  const claims = buildStrictClaims(ruling, chart, cycles);

  // Thứ tự hiển thị 3×3 theo 3 trục Pythagoras: 3-6-9 / 2-5-8 / 1-4-7
  const layout = [3, 6, 9, 2, 5, 8, 1, 4, 7];

  $("#out").innerHTML = `
    <div class="card">
      <div class="kpis">
        <div class="kpi"><b>${ruling.display}</b><span>Số chủ đạo</span></div>
        <div class="kpi"><b>${cycles.personalYear}</b><span>Năm cá nhân (${ry})</span></div>
        <div class="kpi"><b>${cycles.personalMonth}</b><span>Tháng cá nhân</span></div>
        <div class="kpi"><b>${cycles.personalDay}</b><span>Ngày cá nhân</span></div>
      </div>
    </div>

    <div class="card">
      <strong>Biểu đồ ngày sinh (3×3)</strong>
      <div class="grid3" style="margin-top:10px">
        ${layout.map((n) => `<div class="cell"><div class="n">${n}</div><div class="c">${chart.counts[n] ? "×".repeat(chart.counts[n]) : "—"}</div></div>`).join("")}
      </div>
      <div class="tags">
        ${chart.present.map((a) => `<span class="tag ok">Có: ${a.name} (${a.id})</span>`).join("")}
        ${chart.missing.map((a) => `<span class="tag miss">Trống: ${a.id}</span>`).join("")}
      </div>
    </div>

    <div class="card">
      <strong>Chu kỳ 9 năm</strong>
      <div class="cycle">
        ${cycles.years.map((x) => `<div class="yr ${x.now ? "now" : ""}"><div>${x.yr}</div><b>${x.val}</b></div>`).join("")}
      </div>
    </div>

    <div class="card">
      <strong>Luận giải khắt khe (chỉ xuất khi có thẻ căn cứ)</strong>
      ${claims.length ? claims.map((c) => `<div class="claim"><div class="ref">${c.ref}</div><div>${c.text}</div></div>`).join("") : ""}
      <p class="warn">Các chỉ số chưa có thẻ trong kho cục bộ (ví dụ một số mũi tên/năm) được giữ nguyên dạng số, không suy diễn thay.</p>
    </div>
  `;
}

const STORAGE_KEY = "pythagoras_profiles_v1";
const loadProfiles = () => JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
function saveProfile(p) {
  const list = [p, ...loadProfiles().filter((x) => !(x.dob === p.dob && x.name === p.name))].slice(0, 12);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
  renderHistory();
}
function renderHistory() {
  const list = loadProfiles();
  $("#history").innerHTML = list.map((p, i) => `<button class="chip" data-i="${i}" type="button">${p.name || p.dob} (${p.dob})</button>`).join("");
  document.querySelectorAll(".chip").forEach((el) => {
    el.onclick = () => {
      const p = list[Number(el.dataset.i)];
      $("#name").value = p.name || "";
      $("#dob").value = p.dob;
      run(false);
    };
  });
}

function run(persist = true) {
  const profile = {
    name: $("#name").value.trim(),
    dob: $("#dob").value,
    refDate: $("#refDate").value || new Date().toISOString().slice(0, 10)
  };
  if (!profile.dob) return;
  render(profile);
  if (persist) saveProfile(profile);
}

const today = new Date().toISOString().slice(0, 10);
$("#refDate").value = today;
$("#calcBtn").onclick = () => run(true);
renderHistory();
run(false);

if ("serviceWorker" in navigator) navigator.serviceWorker.register("./sw.js").catch(() => {});