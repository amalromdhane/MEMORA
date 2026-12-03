from sqlalchemy import select

from app.infrastructure.db.models import (
    AchievementModel,
    CategoryModel,
    DetectiveQuestionModel,
    ExhibitionModel,
    InnovationModel,
    PassportActivityModel,
    ProductModel,
    TimelineEventModel,
)
from app.infrastructure.db.session import SessionLocal


def seed() -> None:
    db = SessionLocal()
    try:
        if db.scalar(select(CategoryModel.id).limit(1)):
            return
        categories = [
            CategoryModel(name="Climate"),
            CategoryModel(name="Ethics"),
            CategoryModel(name="Mobility"),
        ]
        db.add_all(categories)
        db.flush()
        db.add_all(
            [
                ExhibitionModel(
                    title="Living Archives 2046",
                    description="An exhibition on participatory memory and open historical archives.",
                    category_id=categories[1].id,
                ),
                ExhibitionModel(
                    title="Cities in Transition",
                    description="How low-carbon urban systems evolved between 2026 and 2046.",
                    category_id=categories[0].id,
                ),
            ]
        )
        db.add_all(
            [
                InnovationModel(
                    title="Circular Textile Labs",
                    summary="Repairable sports textiles and reverse logistics for second life.",
                    category_id=categories[0].id,
                    timeline_year=2034,
                ),
                InnovationModel(
                    title="Open Civic AI",
                    summary="AI policy sandboxes requiring explainability and source references.",
                    category_id=categories[1].id,
                    timeline_year=2031,
                ),
            ]
        )
        db.add_all(
            [
                TimelineEventModel(year=2026, title="Nuit de l'Info", description="Prototype culture and civic innovation."),
                TimelineEventModel(year=2035, title="Museum Network", description="Distributed museums sharing validated datasets."),
            ]
        )
        db.add_all(
            [
                ProductModel(
                    name="Endurance Smart Socks",
                    product_type="sports_socks",
                    usage="Trail, gravel and endurance cycling comfort.",
                    skill_level="beginner-intermediate",
                    size_info="EU 36-47",
                    maintenance="Wash cold, no dryer, air dry flat.",
                    repairability="Modular heel patch available through partner workshops.",
                    second_life_advice="Reuse as workshop cloth after textile lifecycle ends.",
                ),
                ProductModel(
                    name="Gravel Bike Nova XR",
                    product_type="gravel_bike",
                    usage="Mixed terrain commuting and bikepacking.",
                    skill_level="intermediate-advanced",
                    size_info="S, M, L, XL frame options",
                    maintenance="Check drivetrain every 300km and bleed brakes yearly.",
                    repairability="Standard components, frame repair network in EU regions.",
                    second_life_advice="Resell certified parts and donate reusable accessories.",
                ),
            ]
        )
        db.add_all(
            [
                PassportActivityModel(name="Visited a digital exhibition", points=10),
                PassportActivityModel(name="Submitted a sustainability commitment", points=15),
            ]
        )
        db.add_all(
            [
                AchievementModel(name="Curious Explorer", description="Complete your first activity", points_threshold=10),
                AchievementModel(name="Future Guardian", description="Reach 25 points", points_threshold=25),
            ]
        )
        db.add_all(
            [
                DetectiveQuestionModel(text="Do you usually verify at least two independent sources before trusting online claims?"),
                DetectiveQuestionModel(text="Do you check publication date and author credentials before sharing information?"),
                DetectiveQuestionModel(text="Can you explain why an answer might be uncertain or incomplete?"),
                DetectiveQuestionModel(text="Do you challenge content that confirms your prior beliefs?"),
                DetectiveQuestionModel(text="Do you track where claims came from when writing reports?"),
            ]
        )
        db.commit()
    finally:
        db.close()


if __name__ == "__main__":
    seed()
