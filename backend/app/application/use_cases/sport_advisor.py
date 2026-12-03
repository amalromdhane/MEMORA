from app.domain.entities import ProductRecommendationInput
from app.domain.repositories import ProductRepository


class SportAdvisorUseCase:
    def __init__(self, repository: ProductRepository) -> None:
        self.repository = repository

    def list_products(self, product_type: str | None = None) -> list[dict]:
        return list(self.repository.list_products(product_type=product_type))

    def recommend(self, payload: ProductRecommendationInput) -> dict:
        products = self.repository.list_products(product_type=payload.product_type)
        if not products:
            return {
                "recommendation": "No product available for selected type.",
                "usage": payload.usage,
                "skill_level": payload.skill_level,
            }
        product = products[0]
        return {
            "product": product,
            "recommendation": f"For {payload.usage} with {payload.skill_level} level, this option balances performance and sustainability.",
            "maintenance": product["maintenance"],
            "repairability": product["repairability"],
            "second_life": product["second_life_advice"],
        }
