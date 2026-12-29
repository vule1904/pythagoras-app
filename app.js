const $ = (s) => document.querySelector(s);
const sumDigits = (str) => [...String(str)].filter((c) => /\d/.test(c)).reduce((a, b) => a + Number(b), 0);
const reduce1 = (n) => {
  while (n > 9) n = sumDigits(n);
  return n;
};

// Quy ước giữ 10, 11/2, 22/4 theo khung David A. Phillips
function calcRulingNumber(y, m, d) {
  const total = sumDigits(`${d}${m}${y}`);
  if ([10, 11, 22].includes(total)) {
    return { value: total, display: total === 11 ? "11/2" : total === 22 ? "22/4" : "10" };
  }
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

// Kho luận giải đầy đủ theo khung TS. David A. Phillips (biên tập lại, không sao chép nguyên văn)
const KB = {
  ruling: {
    2: "Cốt lõi: Kết nối, lắng nghe và làm việc theo nhóm. Điểm mạnh: Tinh tế, giữ hòa khí tốt, hợp vai trò hỗ trợ/điều phối. Điểm nghẽn: Dễ cả nể, hay bị cảm xúc người khác kéo theo. Thực tế: Nên rèn thói quen nói 'không' rõ ràng và chốt ranh giới công việc.",
    3: "Cốt lõi: Tư duy nhanh, diễn đạt và sáng tạo. Điểm mạnh: Nhạy bén thông tin, học nhanh, dễ tạo không khí. Điểm nghẽn: Dễ nói nhiều hơn làm hoặc phân tâm khi mất hứng. Thực tế: Cần gắn ý tưởng với deadline cụ thể.",
    4: "Cốt lõi: Thực tế, kỷ luật và xây nền tảng. Điểm mạnh: Làm việc chắc chắn, đáng tin, giỏi quy trình và kỹ thuật. Điểm nghẽn: Dễ cứng nhắc, ngại thay đổi đột ngột. Thực tế: Nên đặt mục tiêu từng bước rõ ràng, tránh ôm đồm quá nhiều hướng cùng lúc.",
    5: "Cốt lõi: Tự do, trải nghiệm và thích ứng. Điểm mạnh: Linh hoạt, xoay xở tốt, không ngại cái mới. Điểm nghẽn: Dễ chán, khó giữ kỷ luật dài hạn nếu môi trường quá gò bó. Thực tế: Tự tạo khoảng không trong lịch trình để không bị bức bối.",
    6: "Cốt lõi: Trách nhiệm, chăm sóc và cân bằng. Điểm mạnh: Tận tâm, có mắt thẩm mỹ, giỏi lo liệu cho tập thể/gia đình. Điểm nghẽn: Dễ lo bao đồng, ôm việc rồi tự thấy thiệt thòi. Thực tế: Phân biệt rõ giữa giúp đỡ và làm thay.",
    7: "Cốt lõi: Quan sát, kiểm chứng và chiều sâu. Điểm mạnh: Tự học tốt, thích đi tới tận gốc vấn đề, ít bị dắt mũi. Điểm nghẽn: Dễ khép kín, hay tự nghi ngờ hoặc trả giá qua trải nghiệm thực tế. Thực tế: Dành thời gian riêng để nạp lại năng lượng và ghi chép bài học rõ ràng.",
    8: "Cốt lõi: Tổ chức, nguồn lực và tính độc lập. Điểm mạnh: Nhìn được giá trị thực tế, chịu áp lực tốt, hợp quản trị/kinh doanh. Điểm nghẽn: Dễ cứng đầu, giữ áp lực một mình hoặc quá nặng chuyện đúng-sai. Thực tế: Học cách ủy quyền và cân bằng giữa công việc với sức khỏe.",
    9: "Cốt lõi: Tầm nhìn rộng, lý tưởng và trách nhiệm cộng đồng. Điểm mạnh: Nghĩ lớn, dễ đồng cảm, có tinh thần phụng sự. Điểm nghẽn: Dễ thất vọng khi thực tế không như kỳ vọng, hay gánh việc ngoài sức. Thực tế: Chia nhỏ lý tưởng thành các việc làm được ngay trong tuần.",
    10: "Cốt lõi: Độc lập, linh hoạt và tiềm năng bứt phá. Điểm mạnh: Dễ thích nghi, có sức bật khi chọn đúng môi trường. Điểm nghẽn: Dễ đi lòng vòng hoặc an phận nếu thiếu mục tiêu lớn. Thực tế: Cần chọn 1 mũi nhọn đủ thách thức để tập trung thay vì rải sức.",
    11: "Cốt lõi: Nhạy cảm cao, trực giác mạnh và tinh thần hướng tới giá trị sâu. Điểm mạnh: Bắt tín hiệu nhanh, có sức ảnh hưởng tinh thần tốt. Điểm nghẽn: Dễ căng thẳng thần kinh, tự tạo áp lực nội tâm hoặc dao động trước tác động xung quanh. Thực tế: Bắt buộc phải neo mình vào lịch sinh hoạt điều độ, vận động thể chất và công việc có đầu ra cụ thể.",
    22: "Cốt lõi: Xây dựng hệ thống lớn trên nền thực tế. Điểm mạnh: Vừa có tầm nhìn rộng vừa có khả năng tổ chức thực thi. Điểm nghẽn: Rất dễ quá tải, tự áp lực hoặc rơi vào trạng thái ù lì nếu không tìm được đội ngũ phù hợp. Thực tế: Dựng khung từng giai đoạn nhỏ và tìm cộng sự bù khuyết."
  },
  arrows: {
    "1-5-9": "Mũi tên Quyết tâm (1-5-9): Khi đã chốt mục tiêu thì bám rất dai, ít bỏ cuộc giữa chừng. Cần tránh biến thành cố chấp khi hướng đi đã sai.",
    "3-5-7": "Mũi tên Tâm linh (3-5-7): Nhạy với các trải nghiệm tinh thần, thích tự kiểm chứng hơn là nghe người khác nói suông.",
    "3-6-9": "Mũi tên Trí tuệ (3-6-9): Trí nhớ và tư duy hệ thống tốt, thích đọc/phân tích. Dễ bị 'kẹt trong đầu' nếu thiếu vận động hoặc hành động thực tế.",
    "2-5-8": "Mũi tên Cân bằng cảm xúc (2-5-8): Có khả năng điều tiết cảm xúc khá ổn, hiểu được cả lý lẫn tình khi tiếp xúc với người khác.",
    "1-4-7": "Mũi tên Thực tế (1-4-7): Ưu tiên cái làm được ngay, giỏi xoay xở việc cụ thể. Không hợp kiểu nói lý thuyết suông.",
    "1-2-3": "Mũi tên Kế hoạch (1-2-3): Thích sắp xếp trước khi làm, có đầu óc trình tự. Nên tránh trì hoãn vì chờ kế hoạch hoàn hảo.",
    "7-8-9": "Mũi tên Hoạt động (7-8-9): Năng lượng vận động và làm việc cao, dễ bứt phá khi có môi trường năng động.",
    "2-4-6": "Mũi tên Nhạy bén (2-4-6): Quan sát chi tiết và nắm bắt thái độ người khác rất nhanh."
  },
  missingArrows: {
    "1-5-9": "Trống 1-5-9 (Trì hoãn): Dễ bị chần chừ ở bước bắt đầu hoặc bỏ ngang khi mất hứng. Cách bù: Chia việc cực nhỏ và đặt lịch cố định.",
    "3-5-7": "Trống 3-5-7 (Hoài nghi): Thường chỉ tin cái gì sờ thấy hoặc kiểm chứng được. Cách bù: Giữ tư duy mở nhưng vẫn kiểm chứng bằng trải nghiệm thực tế.",
    "3-6-9": "Trống 3-6-9 (Trí nhớ ngắn hạn/đãng trí): Dễ quên việc vặt nếu không ghi lại. Cách bù: Dùng ghi chú/lịch nhắc, không cố nhớ bằng đầu.",
    "2-5-8": "Trống 2-5-8 (Nhạy cảm): Dễ bị ảnh hưởng bởi lời nói hoặc thái độ người khác. Cách bù: Tách bạch cảm xúc cá nhân khỏi nhận xét công việc.",
    "1-4-7": "Trống 1-4-7 (Thiếu trật tự): Dễ làm theo cảm hứng, thiếu quy trình rõ. Cách bù: Rèn thói quen checklist hằng ngày.",
    "1-2-3": "Trống 1-2-3 (Thiếu kế hoạch): Dễ bắt tay làm luôn rồi vừa làm vừa sửa. Cách bù: Dành 5 phút phác khung trước khi triển khai.",
    "7-8-9": "Trống 7-8-9 (Thụ động): Dễ ngại khởi động nếu thiếu tác động bên ngoài. Cách bù: Đặt lịch cố định với người đồng hành."
  },
  personalYear: {
    1: "Năm cá nhân 1 (Khởi đầu): Đáy năng lượng cũ khép lại, mở chu kỳ 9 năm mới. Hợp gieo hạt, thử nghiệm nhỏ, chốt định hướng; không hợp nóng vội.",
    2: "Năm cá nhân 2 (Phát triển nội lực): Nhịp chậm lại để kết nối, học hỏi và giữ sự kiên nhẫn. Hợp củng cố quan hệ và chuẩn bị nền.",
    3: "Năm cá nhân 3 (Mở rộng trí tuệ): Đầu óc sáng hơn, dễ học cái mới, giao tiếp và mở rộng mối quan hệ.",
    4: "Năm cá nhân 4 (Củng cố & kiểm tra): Pha siết kỷ luật, rà soát quy trình, tài chính và sức khỏe. Không hợp mở rộng nóng.",
    5: "Năm cá nhân 5 (Thay đổi & linh hoạt): Dễ có bước ngoặt, dịch chuyển hoặc cơ hội mới. Cần giữ sự tỉnh táo trước các lựa chọn bốc đồng.",
    6: "Năm cá nhân 6 (Sáng tạo & trách nhiệm): Năng lượng dồn vào gia đình, công việc cốt lõi và tạo giá trị thực tế. Hợp chăm chút sản phẩm/dự án hiện có.",
    7: "Năm cá nhân 7 (Thu gọn & đánh giá): Năm kiểm tra sức bền, học từ bài học cũ và nghỉ phục hồi. Hạn chế vay mượn hoặc cam kết dài hạn mạo hiểm.",
    8: "Năm cá nhân 8 (Độc lập & gặt hái): Pha tăng tốc về năng lực tự chủ, tài chính và quản trị. Quyết đoán nhưng cần tính kỹ rủi ro.",
    9: "Năm cá nhân 9 (Hoàn tất chu kỳ): Đỉnh/cuối chu kỳ 9 năm. Hợp chốt sổ, dọn dẹp tồn đọng và chuẩn bị sang trang mới."
  }
};

function buildStrictClaims(ruling, chart, cycles) {
  const claims = [];
  if (KB.ruling[ruling.value]) {
    claims.push({ ref: `Số chủ đạo ${ruling.display}`, text: KB.ruling[ruling.value] });
  }
  chart.present.forEach((a) => {
    if (KB.arrows[a.id]) claims.push({ ref: `Biểu đồ 3×3 · ${a.name} (${a.id})`, text: KB.arrows[a.id] });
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
      <p class="warn">Các chỉ số chưa có thẻ trong kho cục bộ được giữ nguyên dạng số, không suy diễn thay.</p>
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
