function displayGrammar(grammar, elementId) {
    let output = "";

    for (let nt in grammar.productions) {
        let rules = grammar.productions[nt];
        output += nt + " → ";

        for (let i = 0; i < rules.length; i++) {
            if (rules[i].length === 0) {
                output += "ε";
            } else {
                output += rules[i].join("");
            }

            if (i !== rules.length - 1) {
                output += " | ";
            }
        }

        output += "<br>";
    }

    document.getElementById(elementId).innerHTML = output;
}

function handleSimplify() {
    let input = document.getElementById("grammar-input").value;
document.getElementById("results").classList.add("hidden");
try {
    document.getElementById("error-msg").classList.add("hidden");
        let result = simplifyGrammar(input);

        // show results section
        document.getElementById("results").classList.remove("hidden");

        // Step 0
        displayGrammar(result.original, "s0-grammar");

        // Step 1
        displayGrammar(result.step1.grammar, "s1-grammar");

        // Step 2
        displayGrammar(result.step2.grammar, "s2-grammar");

        // Step 3 + Final
        displayGrammar(result.step3.grammar, "s3-grammar");
        displayGrammar(result.step3.grammar, "final-grammar");

    } catch (err) {
        document.getElementById("error-msg").innerText = err.message;
        document.getElementById("error-msg").classList.remove("hidden");
    }
}

document.getElementById("simplify-btn").addEventListener("click", handleSimplify);