from openai import OpenAI

client = OpenAI()
response = client.responses.create(
    model="gpt-6.3-astra",
    background=True,
    input=(
        "Pick a tested import batch that takes at most "
        "10 minutes and uses at most 500 MB. "
        "Measurements (rows, minutes, MB): "
        "(1000, 4, 800), (500, 8, 400), (250, 16, 200). "
        "Check both limits for every batch. "
        "If none pass, say so."
    ),
    tools=[{"type": "clock"}],
    reasoning={
        "experimental": {
            "persistent": {"deadline": "24h"}
        }
    },
)
print(response.id, response.status)
