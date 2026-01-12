import os
import sys


sys.path.append(os.path.dirname(os.path.abspath(__file__)))

from model.agent import agent


inputs = {
    "messages": [
        ("user", "Extract analytical names for this url: https://www.abbvie.com/patients/products.html")
    ]
}

print("--- Running Analytics Audit ---")


result = agent.invoke(inputs)


final_response = result["messages"][-1].content
with open("output.json","w") as f:
    f.write(final_response)

