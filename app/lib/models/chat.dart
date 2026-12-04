class ChatCard {
  ChatCard.fromJson(Map<String, dynamic> json)
    : kind = json['kind'] as String,
      id = json['id'] as String,
      title = json['title'] as String,
      summary = json['summary'] as String,
      url = json['url'] as String;

  final String kind;
  final String id;
  final String title;
  final String summary;
  final String url;
}

class ChatDay {
  ChatDay.fromJson(Map<String, dynamic> json)
    : day = json['day'] as int,
      spots = (json['spots'] as List)
          .cast<Map<String, dynamic>>()
          .map(ChatCard.fromJson)
          .toList();

  final int day;
  final List<ChatCard> spots;
}

class ChatReply {
  ChatReply.fromJson(Map<String, dynamic> json)
    : answer = json['answer'] as String,
      cards = (json['cards'] as List)
          .cast<Map<String, dynamic>>()
          .map(ChatCard.fromJson)
          .toList(),
      itinerary = _itinerary(json);

  final String answer;
  final List<ChatCard> cards;
  final List<ChatDay> itinerary;
}

class ChatPackage {
  ChatPackage.fromJson(Map<String, dynamic> json)
    : summary = json['summary'] as String,
      theme = json['theme'] as String,
      itinerary = _itinerary(json);

  final String summary;
  final String theme;
  final List<ChatDay> itinerary;
}

List<ChatDay> _itinerary(Map<String, dynamic> json) =>
    (json['itinerary'] as List)
        .cast<Map<String, dynamic>>()
        .map(ChatDay.fromJson)
        .toList();
