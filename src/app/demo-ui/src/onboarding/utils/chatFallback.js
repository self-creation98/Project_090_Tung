export const getSmartFallback = (question, user = {}) => {
  const q = question.toLowerCase();
  if (q.match(/^(xin chào|chào|hello|hi|hey|helo|alo|chào bạn|xin chào bạn)[!,.\s]*$/) || q === "xin chào" || q === "chào" || q === "hello" || q === "hi") {
    const name = user.full_name || "bạn";
    let greeting = "";
    if (user.vai_tro === "nhan_vien_moi") greeting = `Xin chào ${name}! 👋 Rất vui được đồng hành cùng bạn trong hành trình onboarding. Nếu cần hỗ trợ gì — về chính sách, quy trình, hay bất kỳ thắc mắc nào — hãy cứ hỏi tôi nhé!`;
    else if (user.vai_tro === "quan_ly") greeting = `Xin chào ${name}! 👔 Rất vui được hỗ trợ bạn hôm nay. Tôi có thể giúp bạn tra cứu chính sách, quy trình nội bộ, hay bất kỳ câu hỏi nào về team — cứ hỏi thoải mái nhé!`;
    else if (user.vai_tro === "hr_admin") greeting = `Xin chào ${name}! 🧑‍💼 Rất vui được hỗ trợ bạn. Tôi sẵn sàng giúp bạn tra cứu thông tin, giải đáp thắc mắc về onboarding, hoặc bất kỳ vấn đề nào bạn cần!`;
    else greeting = `Xin chào ${name}! 😊 Rất vui được gặp bạn! Nếu cần hỗ trợ gì, hãy cho tôi biết nhé!`;
    return { text: greeting, sources: [] };
  }

  if (q.includes("tôi là ai") || q.includes("tên tôi") || q.includes("vai trò của tôi") || q.includes("thông tin của tôi") || q.includes("tài khoản của tôi")) {
    const name = user.full_name || "bạn";
    const jobTitle = user.role || null;
    const dept = user.department || null;
    const titlePart = jobTitle ? `**${jobTitle}**` : null;
    const deptPart = dept ? `phòng **${dept}**` : null;
    const infoLine = [titlePart, deptPart].filter(Boolean).join(", ");
    let greeting = "";
    if (user.vai_tro === "nhan_vien_moi") greeting = `Xin chào **${name}**! 👋 ${infoLine ? `Bạn đang là ${infoLine}.` : ""} Rất vui được đồng hành cùng bạn trong hành trình onboarding — nếu có bất cứ câu hỏi nào, cứ hỏi tôi nhé!`;
    else if (user.vai_tro === "quan_ly") greeting = `Xin chào **${name}**! 👔 ${infoLine ? `Bạn là ${infoLine}.` : ""} Nếu cần hỗ trợ gì về team hay quy trình nội bộ, hãy cứ hỏi tôi nhé!`;
    else if (user.vai_tro === "hr_admin") greeting = `Xin chào **${name}**! 🧑‍💼 ${infoLine ? `Bạn là ${infoLine}.` : ""} Tôi sẵn sàng hỗ trợ bạn quản lý onboarding và giải đáp mọi thắc mắc!`;
    else greeting = `Xin chào **${name}**! 😊 ${infoLine ? `Bạn là ${infoLine}.` : ""} Hãy cho tôi biết nếu bạn cần hỗ trợ gì nhé!`;
    greeting += `\n\nNếu cần hỗ trợ gì trong quá trình làm việc, đừng ngại hỏi tôi nhé! 😊`;
    return { text: greeting, sources: [] };
  }

  return { 
    text: `⚠️ **Lỗi kết nối**\n\nHệ thống AI hiện đang tạm thời gián đoạn hoặc không thể kết nối tới server. Vui lòng thử lại sau ít phút.`, 
    sources: [] 
  };
};