import { Utensils, Footprints, MoonStar, MessagesSquare, House, ClipboardList, NotebookPen } from "lucide-react";

// Hai trang dùng chung tiêu đề, phần đọc nhanh và đường dẫn của từng bài.
export const articles = [
  {
    slug: "an-uong-hang-ngay",
    icon: Utensils,
    title: "Ăn uống hằng ngày",
    text: "Hỏi ba mẹ muốn ăn món gì và thường dùng bữa vào giờ nào. Nếu ba mẹ vẫn thích tự nấu, bạn có thể phụ đi chợ, sơ chế nguyên liệu hoặc dọn dẹp sau bữa ăn.",
    sections: [
      {
        heading: "Chọn món cùng nhau",
        body: "Thay vì hỏi chung “Hôm nay ăn gì?”, bạn có thể gợi ý hai món quen thuộc để ba mẹ chọn. Hỏi thêm món nào muốn để dành cho bữa sau và món nào gia đình sẽ cùng chuẩn bị.",
      },
      {
        heading: "Chia việc trong bếp",
        body: "Nếu mẹ thích tự nêm nếm, bạn có thể rửa rau và chuẩn bị sẵn dụng cụ ở nơi mẹ quen dùng. Đến giờ ăn, cả nhà cùng dọn bàn để mẹ vẫn được làm phần việc mình thích.",
      },
      {
        heading: "Ghi chú cho người đến hỗ trợ",
        body: "Một lời nhắn cụ thể giúp người nhận ca dễ làm theo. Chẳng hạn, “Ba ăn trưa lúc 11 giờ 30. Ba muốn tự dọn chén đũa, nhờ cô phụ hâm nóng thức ăn và dọn bếp sau bữa”.",
      },
    ],
  },
  {
    slug: "van-dong-va-di-lai",
    icon: Footprints,
    title: "Vận động và đi lại",
    text: "Nếu ông bà thích đi dạo, hãy cùng chọn tuyến đường quen thuộc, giờ đi và nơi nghỉ chân. Hỏi xem ông bà muốn có người đi cùng vào những buổi nào trong tuần.",
    sections: [
      {
        heading: "Chọn điểm đến quen thuộc",
        body: "Hỏi người thân muốn ra ngoài để làm gì. Một vòng quanh sân, ghé thăm hàng xóm hoặc ngồi trò chuyện ở ghế đá đều có thể là lý do để hai người dành thời gian bên nhau.",
      },
      {
        heading: "Thống nhất cách đi cùng",
        body: "Trước khi ra cửa, hỏi ông bà muốn tự đi, khoác tay hay cần người cầm giúp đồ. Để ông bà chọn nhịp đi và chủ động quyết định lúc nghỉ hoặc trở về.",
      },
      {
        heading: "Chuẩn bị phương án khi trời mưa",
        body: "Thống nhất trước một lựa chọn trong nhà. Ví dụ, thay vì ra công viên, ông có thể muốn cùng bạn đi dọc hành lang rồi ghé phòng sinh hoạt chung đọc báo.",
      },
    ],
  },
  {
    slug: "giac-ngu-va-thoi-gian-nghi-ngoi",
    icon: MoonStar,
    title: "Giấc ngủ và thời gian nghỉ ngơi",
    text: "Ghi lại giờ thức dậy, giờ nghỉ trưa và giờ đi ngủ quen thuộc của người thân. Khi đặt lịch chăm sóc, hãy chọn khung giờ để các hoạt động trong nhà ít làm gián đoạn giấc nghỉ.",
    sections: [
      {
        heading: "Tìm khung giờ cần yên tĩnh",
        body: "Hỏi giờ người thân thường nghỉ và những âm thanh dễ làm họ thức giấc. Ghi riêng thói quen ngày thường và cuối tuần nếu hai lịch sinh hoạt khác nhau.",
      },
      {
        heading: "Sắp việc theo nhịp sinh hoạt",
        body: "Nếu bà nghỉ sau bữa trưa, hãy thống nhất làm những việc gây tiếng động như hút bụi hoặc xay thức ăn trước bữa ăn. Dành lúc bà nghỉ để chuẩn bị đồ dùng cho buổi chiều.",
      },
      {
        heading: "Nhắn người nhận ca",
        body: "Bạn có thể ghi “Mẹ thường nghỉ từ 13 giờ đến 14 giờ. Khi đến, nhờ cô nhắn cho con thay vì bấm chuông”. Hỏi lại người thân trước khi giữ lời nhắn này cho những buổi sau.",
      },
    ],
  },
  {
    slug: "tro-chuyen-va-cham-soc-tinh-than",
    icon: MessagesSquare,
    title: "Trò chuyện và chăm sóc tinh thần",
    text: "Thử mở đầu câu chuyện bằng một tấm ảnh gia đình hoặc bản nhạc ông bà yêu thích. Hãy để ông bà chọn chủ đề, kể theo nhịp riêng và dành thời gian lắng nghe.",
    sections: [
      {
        heading: "Bắt đầu từ một kỷ niệm",
        body: "Chọn một tấm ảnh người thân thích rồi hỏi “Hôm đó cả nhà mình đi đâu vậy bà?”. Nếu bà muốn kể về một người trong ảnh, hãy để câu chuyện đi theo hướng bà chọn.",
      },
      {
        heading: "Dành khoảng lặng cho người kể",
        body: "Tắt bớt âm thanh xung quanh và hỏi từng câu một. Khi người thân dừng lời, hãy chờ một chút trước khi hỏi tiếp. Đôi khi họ chỉ muốn có người ngồi bên cạnh.",
      },
      {
        heading: "Giữ liên lạc theo cách người thân thích",
        body: "Cuối buổi, cùng chọn một việc cho lần gặp tới, chẳng hạn xem tiếp cuốn album hoặc gọi cho một người bạn cũ. Hỏi xem người thân muốn tự gọi hay cần bạn giúp kết nối.",
      },
    ],
  },
  {
    slug: "sap-xep-khong-gian-sinh-hoat",
    icon: House,
    title: "Sắp xếp không gian sinh hoạt",
    text: "Cùng người thân xem lại lối đi từ phòng ngủ đến nhà vệ sinh. Dọn những vật dễ vướng chân, kiểm tra đèn hành lang và hỏi ý kiến trước khi chuyển đồ dùng quen thuộc sang chỗ mới.",
    sections: [
      {
        heading: "Đi một vòng theo lối quen",
        body: "Cùng người thân đi từ giường ngủ đến phòng khách và nhà vệ sinh. Hỏi chỗ nào họ thường phải né đồ, với tay hoặc tìm công tắc để biết nên bắt đầu từ đâu.",
      },
      {
        heading: "Chọn vị trí cho đồ thường dùng",
        body: "Để kính, điện thoại và chìa khóa ở những vị trí người thân chọn. Có thể dùng một chiếc khay riêng cho đồ nhỏ để sau mỗi lần dùng ai cũng biết chỗ cất lại.",
      },
      {
        heading: "Thử lại sau khi sắp xếp",
        body: "Mời người thân thử tìm một món đồ và đi lại theo lối thường ngày. Nếu cách bố trí mới bất tiện, hãy cùng đổi lại rồi nhắn người đến hỗ trợ giữ nguyên vị trí đã thống nhất.",
      },
    ],
  },
  {
    slug: "chuan-bi-cho-buoi-cham-soc-dau-tien",
    icon: ClipboardList,
    title: "Chuẩn bị cho buổi chăm sóc đầu tiên",
    text: "Cùng người thân thống nhất việc nào cần hỗ trợ, việc nào muốn tự làm. Khi nhân viên đến, hãy giới thiệu cách xưng hô, thói quen sinh hoạt và người cần liên hệ khi có thay đổi.",
    sections: [
      {
        heading: "Trước khi nhân viên đến",
        body: "Mở lịch hẹn để kiểm tra thời gian, đơn vị và gói đã chọn. Cùng người thân chọn hai hoặc ba việc ưu tiên trong phạm vi gói, đồng thời nói rõ việc nào họ muốn tự làm.",
      },
      {
        heading: "Khi bắt đầu buổi chăm sóc",
        body: "Giới thiệu mọi người bằng cách xưng hô mà người thân thấy thoải mái. Chỉ vị trí các vật dụng được phép dùng, khu vực riêng tư và cách liên hệ với gia đình khi có thay đổi.",
      },
      {
        heading: "Trước khi kết thúc buổi đầu",
        body: "Dành vài phút hỏi người thân điều gì khiến họ dễ chịu và điều gì muốn đổi. Ghi lại một điều cụ thể cho buổi sau, chẳng hạn chuyển giờ đọc báo sang sau bữa sáng.",
      },
    ],
  },
  {
    slug: "ban-giao-giua-cac-ca-cham-soc",
    icon: NotebookPen,
    title: "Bàn giao giữa các ca chăm sóc",
    text: "Cuối mỗi ca, ghi ngắn gọn việc đã làm, việc còn chờ và điều người thân muốn thay đổi. Chẳng hạn, nếu bà muốn đi dạo muộn hơn vào ngày mai, hãy ghi rõ giờ mới cho người nhận ca.",
    sections: [
      {
        heading: "Ghi việc đã làm và việc còn chờ",
        body: "Chia ghi chú thành hai phần ngắn. Ví dụ, “Đã chuẩn bị bữa chiều và dọn bếp. Còn chờ con gái mang cuốn album đến lúc 16 giờ”. Ghi rõ ai phụ trách nếu có việc cần tiếp nối.",
      },
      {
        heading: "Ghi đúng mong muốn của người thân",
        body: "Hỏi lại trước khi viết điều người thân muốn thay đổi. Câu “Bà muốn đi dạo lúc 17 giờ thay vì 16 giờ” giúp người nhận ca hiểu rõ hơn câu “Đổi giờ đi dạo”.",
      },
      {
        heading: "Xác nhận với người nhận ca",
        body: "Cùng đọc lại giờ hẹn tiếp theo và những việc còn chờ. Chỉ chuyển ghi chú cho người cần biết, tránh để thông tin riêng của gia đình ở nơi nhiều người cùng xem.",
      },
    ],
  },
];
