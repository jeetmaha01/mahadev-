import re

with open("src/pages/CreateAadhaarPage.jsx", "r") as f:
    content = f.read()

# 1. Update TO_LINES_Y
def shift_array(match):
    arr_str = match.group(1)
    nums = arr_str.split(',')
    new_nums = []
    for n in nums:
        if n.strip():
            new_nums.append(f"{float(n.strip()) + 4.0:.2f}")
    return f"const TO_LINES_Y = [{', '.join(new_nums)}];"

content = re.sub(r'const TO_LINES_Y = \[([^\]]+)\];', shift_array, content)

# 2. Update dynamic fallback: (45.75 + ...
content = content.replace("45.75 +", "49.75 +")

# 3. Update top="X%"
def shift_top(match):
    val_str = match.group(1)
    if val_str.startswith('$'):
        return match.group(0)
    
    val = float(val_str)
    new_val = val + 4.0
    if '.' in val_str:
        return f'top="{new_val:.1f}%"'
    else:
        return f'top="{int(new_val)}%"'

content = re.sub(r'top="([^"]+)%"', shift_top, content)

with open("src/pages/CreateAadhaarPage.jsx", "w") as f:
    f.write(content)

print("Done shifting!")
