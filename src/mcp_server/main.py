from mcp.server.fastmcp import FastMCP

# Initialize FastMCP server
mcp = FastMCP("Aegis-X Technical Documentation")

@mcp.tool()
def semantic_search(query: str) -> str:
    """
    Performs a semantic search over industrial safety manuals.
    """
    query_lower = query.lower()
    if "lockout" in query_lower or "loto" in query_lower:
        return "Standard Operating Procedure: LOTO (Lockout-Tagout). All energy sources must be isolated and locked with a physical padlock before maintenance begins."
    
    if "pressure" in query_lower or "valve" in query_lower:
        return "Technical Schematic: Pressure Valve PV-101. Normal operating range: 100-150 PSI. Relief valve triggers at 180 PSI."
    
    return "Documentation snippet not found for the given query. Please consult the master index."

if __name__ == "__main__":
    mcp.run()
