import os
from dotenv import load_dotenv
from langchain_openai import AzureChatOpenAI
from langgraph.prebuilt import create_react_agent
from tools.href_extractor import run as href_extractor_run
import prompt as prompt_module 

load_dotenv()

llm = AzureChatOpenAI(
    azure_endpoint=os.getenv("AZURE_END_POINT"),
    api_key=os.getenv("AZURE_API_KEY"),
    api_version=os.getenv("AZURE_VERSION"),
    azure_deployment=os.getenv("AZURE_DEPLOYMENT"),
    temperature=0
)


agent = create_react_agent(
    model=llm,
    tools=[href_extractor_run],
    prompt=prompt_module.SYSTEM_PROMPT
)