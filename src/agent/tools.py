"""
Tool definitions for the agent.
Add new tools by creating a function and registering it in the TOOLS dict.
"""

import httpx


def search_web(query: str) -> str:
    """Search for information on the web (placeholder)."""
    return f"Search results for: {query}"


def calculate(expression: str) -> str:
    """Evaluate a math expression."""
    try:
        result = eval(expression, {"__builtins__": {}})
        return str(result)
    except Exception as e:
        return f"Error: {e}"


def fetch_url(url: str) -> str:
    """Fetch content from a URL."""
    try:
        resp = httpx.get(url, timeout=10, follow_redirects=True)
        return resp.text[:2000]
    except Exception as e:
        return f"Error: {e}"


def get_onboarding_contacts(employee_id: str) -> str:
    """Retrieve the onboarding contacts (Manager and HR Admin) for a given employee."""
    try:
        from src.backend.database import get_supabase
        supabase = get_supabase()
        
        # Get employee's manager_id
        emp_result = supabase.table("employees").select("manager_id").eq("id", employee_id).execute()
        if not emp_result.data:
            return f"Error: Employee with ID {employee_id} not found."
            
        manager_id = emp_result.data[0].get("manager_id")
        contacts = []
        
        if manager_id:
            manager_result = supabase.table("employees").select("full_name, email").eq("id", manager_id).execute()
            if manager_result.data:
                mgr = manager_result.data[0]
                contacts.append(f"Manager: {mgr.get('full_name')} ({mgr.get('email')})")
        
        # Get HR Admin(s)
        hr_result = supabase.table("employees").select("full_name, email").eq("vai_tro", "hr_admin").limit(2).execute()
        if hr_result.data:
            hr_contacts = [f"{hr.get('full_name')} ({hr.get('email')})" for hr in hr_result.data]
            contacts.append(f"HR Contact(s): {', '.join(hr_contacts)}")
            
        if not contacts:
            return "No contacts found."
            
        return "\n".join(contacts)
    except Exception as e:
        return f"Error querying contacts: {str(e)}"


# Tool registry - the agent uses this dict
TOOLS = {
    "search_web": {
        "fn": search_web,
        "description": "Search for information on the web",
        "parameters": {"query": "string"},
    },
    "calculate": {
        "fn": calculate,
        "description": "Evaluate a math expression",
        "parameters": {"expression": "string"},
    },
    "fetch_url": {
        "fn": fetch_url,
        "description": "Fetch content from a URL",
        "parameters": {"url": "string"},
    },
    "get_onboarding_contacts": {
        "fn": get_onboarding_contacts,
        "description": "Retrieve the onboarding contacts (Manager and HR Admin) for a given employee by employee_id",
        "parameters": {"employee_id": "string"},
    },
}


def get_tool_schemas() -> list[dict]:
    """Return tool schemas in Anthropic API format."""
    schemas = []
    for name, tool in TOOLS.items():
        schemas.append({
            "name": name,
            "description": tool["description"],
            "input_schema": {
                "type": "object",
                "properties": {
                    k: {"type": v, "description": k}
                    for k, v in tool["parameters"].items()
                },
                "required": list(tool["parameters"].keys()),
            },
        })
    return schemas


def execute_tool(name: str, args: dict) -> str:
    """Execute a tool by name."""
    tool = TOOLS.get(name)
    if not tool:
        return f"Tool '{name}' does not exist"
    return tool["fn"](**args)
