"""설화 주소: 제주 관광지에 얽힌 신화·전설 카드와 패키지 코스. 누구나 볼 수 있습니다.

설화는 전승이라 사실이 아닐 수 있고, 신규 장소의 좌표·거리는 대략값입니다. (일은 services/legend.py)
"""

from fastapi import APIRouter, Depends, Request

from repo import get_repo
from schemas import LegendGuide
from services import legend
from services.photos import absolute_url, with_photo_address

router = APIRouter(prefix="/legends", tags=["설화"])


@router.get("", response_model=LegendGuide)
def legends(request: Request, repo=Depends(get_repo)):
    """설화 카드 64편 + 패키지 코스 6개. 설화 이름과 같은 관광지가 DB 에 있으면 사진·위치를 붙입니다."""
    spots = repo.list_by_titles(legend.legend_titles())
    guide = legend.legend_guide(spots)
    for card in guide["legends"]:
        if card["spot"]:
            card["spot"] = with_photo_address(card["spot"], request)   # DB 사진 주소에 이 서버 주소를 붙입니다
        if card.get("image"):
            card["image"] = absolute_url(card["image"], request)       # 설화 삽화 주소도 완성합니다
    return guide
